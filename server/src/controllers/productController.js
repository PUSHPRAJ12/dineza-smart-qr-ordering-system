
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import {
  deleteImage,
  isCloudinaryConfigured,
  uploadImageBuffer,
} from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const PRODUCT_FIELDS = new Set([
  'name',
  'description',
  'tagline',
  'price',
  'categoryId',
  'isVeg',
  'isAvailable',
  'isFeatured',
  'prepTime',
  'image',
  'imagePublicId',
  'icon',
  'accent',
  'spiceOptions',
  'sizes',
  'addons',
]);

const CATEGORY_FIELDS = 'name slug emoji';

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

const ensureValidId = (id, label = 'Product') => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ApiError(400, `Invalid ${label.toLowerCase()} ID.`);
  }
};

const parseBoolean = (value, fieldName) => {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;

  throw new ApiError(400, `${fieldName} must be a boolean.`);
};

const parseNonNegativeNumber = (value, fieldName) => {
  if (value === '' || value === null || value === undefined) {
    throw new ApiError(
      400,
      `${fieldName} must be a valid non-negative number.`
    );
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new ApiError(
      400,
      `${fieldName} must be a valid non-negative number.`
    );
  }

  return parsed;
};

const parseString = (value, fieldName, { required = false } = {}) => {
  if (typeof value !== 'string') {
    throw new ApiError(400, `${fieldName} must be a string.`);
  }

  const parsed = value.trim();

  if (required && !parsed) {
    throw new ApiError(400, `${fieldName} is required.`);
  }

  return parsed;
};

const parseStringArray = (value, fieldName) => {
  if (!Array.isArray(value)) {
    throw new ApiError(400, `${fieldName} must be an array of strings.`);
  }

  return value.map((item, index) => {
    if (typeof item !== 'string' || !item.trim()) {
      throw new ApiError(
        400,
        `${fieldName}[${index}] must be a non-empty string.`
      );
    }

    return item.trim();
  });
};

const parseSizes = (value) => {
  if (!Array.isArray(value)) {
    throw new ApiError(400, 'sizes must be an array.');
  }

  return value.map((size, index) => {
    if (!size || typeof size !== 'object' || Array.isArray(size)) {
      throw new ApiError(400, `sizes[${index}] must be an object.`);
    }

    const allowedKeys = new Set(['id', 'label', 'priceDelta']);

    const unknownKey = Object.keys(size).find(
      (key) => !allowedKeys.has(key)
    );

    if (unknownKey) {
      throw new ApiError(
        400,
        `Unknown field sizes[${index}].${unknownKey}.`
      );
    }

    const parsed = {
      id: parseString(size.id, `sizes[${index}].id`, {
        required: true,
      }),
      label: parseString(size.label, `sizes[${index}].label`, {
        required: true,
      }),
      priceDelta: Number(size.priceDelta ?? 0),
    };

    if (!Number.isFinite(parsed.priceDelta)) {
      throw new ApiError(
        400,
        `sizes[${index}].priceDelta must be a valid number.`
      );
    }

    return parsed;
  });
};

const parseAddons = (value) => {
  if (!Array.isArray(value)) {
    throw new ApiError(400, 'addons must be an array.');
  }

  return value.map((addon, index) => {
    if (!addon || typeof addon !== 'object' || Array.isArray(addon)) {
      throw new ApiError(400, `addons[${index}] must be an object.`);
    }

    const allowedKeys = new Set(['id', 'label', 'price']);

    const unknownKey = Object.keys(addon).find(
      (key) => !allowedKeys.has(key)
    );

    if (unknownKey) {
      throw new ApiError(
        400,
        `Unknown field addons[${index}].${unknownKey}.`
      );
    }

    return {
      id: parseString(addon.id, `addons[${index}].id`, {
        required: true,
      }),
      label: parseString(addon.label, `addons[${index}].label`, {
        required: true,
      }),
      price: parseNonNegativeNumber(
        addon.price ?? 0,
        `addons[${index}].price`
      ),
    };
  });
};

const buildProductPayload = (body, { isCreate = false } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object.');
  }

  const unknownField = Object.keys(body).find(
    (field) => !PRODUCT_FIELDS.has(field)
  );

  if (unknownField) {
    throw new ApiError(400, `Unknown product field: ${unknownField}.`);
  }

  if (isCreate) {
    for (const requiredField of ['name', 'price', 'categoryId']) {
      if (
        body[requiredField] === undefined ||
        body[requiredField] === null
      ) {
        throw new ApiError(400, `${requiredField} is required.`);
      }
    }
  }

  const payload = {};

  if ('name' in body) {
    payload.name = parseString(body.name, 'name', {
      required: true,
    });
  }

  if ('description' in body) {
    payload.description = parseString(body.description, 'description');
  }

  if ('tagline' in body) {
    payload.tagline = parseString(body.tagline, 'tagline');
  }

  if ('price' in body) {
    payload.price = parseNonNegativeNumber(body.price, 'price');
  }

  if ('categoryId' in body) {
    ensureValidId(body.categoryId, 'Category');
    payload.categoryId = body.categoryId;
  }

  for (const field of ['isVeg', 'isAvailable', 'isFeatured']) {
    if (field in body) {
      payload[field] = parseBoolean(body[field], field);
    }
  }

  for (const field of ['prepTime', 'icon', 'accent', 'imagePublicId']) {
    if (field in body) {
      payload[field] = parseString(body[field], field);
    }
  }

  if ('image' in body) {
    const imgUrl = parseString(body.image, 'image');
    if (imgUrl && !/^https?:\/\/.+/i.test(imgUrl)) {
      throw new ApiError(400, 'image must be a valid HTTP/HTTPS URL.');
    }
    payload.image = imgUrl;
  }

  if ('spiceOptions' in body) {
    payload.spiceOptions = parseStringArray(
      body.spiceOptions,
      'spiceOptions'
    );
  }

  if ('sizes' in body) {
    payload.sizes = parseSizes(body.sizes);
  }

  if ('addons' in body) {
    payload.addons = parseAddons(body.addons);
  }

  if (isCreate && !('tagline' in body)) {
    payload.tagline = payload.description || '';
  }

  return payload;
};

const ensureActiveCategory = async (categoryId) => {
  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  }).select('_id');

  if (!category) {
    throw new ApiError(
      400,
      'Selected category does not exist or is inactive.'
    );
  }
};

export const listProducts = asyncHandler(async (_req, res) => {
  ensureDb();

  const products = await Product.find({})
    .populate('categoryId', CATEGORY_FIELDS)
    .sort({ createdAt: -1 });

  res.json(new ApiResponse(200, products));
});

export const createProduct = asyncHandler(async (req, res) => {
  ensureDb();

  const payload = buildProductPayload(req.body, {
    isCreate: true,
  });

  await ensureActiveCategory(payload.categoryId);

  const product = await Product.create(payload);

  const populated = await product.populate(
    'categoryId',
    CATEGORY_FIELDS
  );

  res
    .status(201)
    .json(new ApiResponse(201, populated, 'Product created'));
});

export const uploadProductImage = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, 'Cloudinary credentials are not configured on the server.');
  }

  if (!req.file?.buffer) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }

  const uploaded = await uploadImageBuffer(req.file.buffer, 'dineza/menu');

  res.status(201).json(
    new ApiResponse(
      201,
      {
        imageUrl: uploaded.secure_url,
        publicId: uploaded.public_id,
        width: uploaded.width,
        height: uploaded.height,
      },
      'Dish image uploaded to Cloudinary'
    )
  );
});

export const updateProduct = asyncHandler(async (req, res) => {
  ensureDb();

  ensureValidId(req.params.id);

  const payload = buildProductPayload(req.body);

  if (Object.keys(payload).length === 0) {
    throw new ApiError(
      400,
      'At least one valid product field is required.'
    );
  }

  if (payload.categoryId) {
    await ensureActiveCategory(payload.categoryId);
  }

  const existing = await Product.findById(req.params.id).select('imagePublicId');
  if (!existing) {
    throw new ApiError(404, 'Product not found.');
  }

  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: payload },
    {
      new: true,
      runValidators: true,
      context: 'query',
    }
  ).populate('categoryId', CATEGORY_FIELDS);

  if (
    existing.imagePublicId &&
    'imagePublicId' in payload &&
    payload.imagePublicId !== existing.imagePublicId
  ) {
    await deleteImage(existing.imagePublicId);
  }

  res.json(new ApiResponse(200, updated, 'Product updated'));
});

export const deleteProduct = asyncHandler(async (req, res) => {
  ensureDb();

  ensureValidId(req.params.id);

  const deleted = await Product.findByIdAndDelete(req.params.id);

  if (!deleted) {
    throw new ApiError(404, 'Product not found.');
  }

  if (deleted.imagePublicId) {
    await deleteImage(deleted.imagePublicId);
  }

  res.json(new ApiResponse(200, deleted, 'Product deleted'));
});
