
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

const ensureValidId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ApiError(400, 'Invalid category ID.');
  }
};

const parseCategoryPayload = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object.');
  }

  const allowedFields = new Set(['name', 'emoji', 'description']);
  const unknownField = Object.keys(body).find(
    (key) => !allowedFields.has(key)
  );

  if (unknownField) {
    throw new ApiError(400, `Unknown category field: ${unknownField}.`);
  }

  if (typeof body.name !== 'string' || !body.name.trim()) {
    throw new ApiError(400, 'Category name is required.');
  }

  const payload = { name: body.name.trim() };

  if ('emoji' in body) {
    if (typeof body.emoji !== 'string') {
      throw new ApiError(400, 'emoji must be a string.');
    }
    payload.emoji = body.emoji.trim() || '🍽️';
  }

  if ('description' in body) {
    if (typeof body.description !== 'string') {
      throw new ApiError(400, 'description must be a string.');
    }
    payload.description = body.description.trim();
  }

  payload.slug = payload.name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return payload;
};

export const listCategories = asyncHandler(async (_req, res) => {
  ensureDb();

  const categories = await Category.find({ isActive: true }).sort({
    name: 1,
  });

  res.json(new ApiResponse(200, categories));
});

export const createCategory = asyncHandler(async (req, res) => {
  ensureDb();

  const payload = parseCategoryPayload(req.body);

  const existingCategory = await Category.findOne({
    name: {
      $regex: `^${payload.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      $options: 'i',
    },
  }).select('_id');

  if (existingCategory) {
    throw new ApiError(409, 'A category with this name already exists.');
  }

  const category = await Category.create(payload);

  res
    .status(201)
    .json(new ApiResponse(201, category, 'Category created'));
});

export const deleteCategory = asyncHandler(async (req, res) => {
  ensureDb();
  ensureValidId(req.params.id);

  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const linkedProducts = await Product.countDocuments({
    categoryId: category._id,
  });

  if (linkedProducts > 0) {
    throw new ApiError(
      409,
      `Cannot delete this category because ${linkedProducts} product(s) are assigned to it. Move or delete those products first.`
    );
  }

  await category.deleteOne();

  res.json(new ApiResponse(200, category, 'Category deleted'));
});
