import mongoose from 'mongoose';
import env from '../config/env.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import '../models/Category.js';
import Product from '../models/Product.js';

const DISH_IMAGE_MAP = {
  'truffle mushroom flatbread':
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
  'crispy lotus stem & honey chili':
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
  'smoked pepperoni & hot honey':
    'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80',
  'chargrilled paneer tikka bowl':
    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80',
  'peri-peri chicken smash burger':
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
  'butter garlic prawns & sourdough':
    'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=80',
  'yuzu mint cooler':
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
  'belgian chocolate hazelnut tart':
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
  'burrata & heirloom bruschetta':
    'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80',
  'margherita di bufala':
    'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80',
  'wild mushroom truffle risotto':
    'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80',
  'spicy salmon dragon roll':
    'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80',
  'smoked cheddar brisket burger':
    'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80',
  'cacio e pepe tagliatelle':
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80',
  'iced espresso tonic':
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
  'pistachio tiramisu':
    'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80',
};

const CATEGORY_FALLBACKS = {
  pizzas: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
  starters: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
  mains: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
  pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80',
  asian: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80',
  beverages: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
  desserts: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
};

const DEFAULT_FOOD_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85';

const slugify = (text = '') =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'dish';

const resolveSourceUrl = (product) => {
  if (product.image && /^https?:\/\/.+/i.test(product.image)) {
    return product.image;
  }
  const key = (product.name || '').trim().toLowerCase();
  if (DISH_IMAGE_MAP[key]) return DISH_IMAGE_MAP[key];
  const catSlug = (product.categoryId?.slug || '').toLowerCase();
  return CATEGORY_FALLBACKS[catSlug] || DEFAULT_FOOD_IMAGE;
};

async function migrate() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is missing.');
  }
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary credentials are not configured in server/.env.');
  }

  await mongoose.connect(env.mongoUri);
  const products = await Product.find({}).populate('categoryId', 'slug name').sort({ createdAt: 1 });
  const targetPrefix = `https://res.cloudinary.com/${env.cloudinary.cloudName}/`;

  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  for (const product of products) {
    if (product.image?.startsWith(targetPrefix) && product.imagePublicId) {
      skipped += 1;
      continue;
    }

    const sourceUrl = resolveSourceUrl(product);
    const publicId = `${slugify(product.name)}-${String(product._id).slice(-6)}`;

    try {
      const uploaded = await cloudinary.uploader.upload(sourceUrl, {
        folder: 'dineza/menu',
        public_id: publicId,
        overwrite: true,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      });

      product.image = uploaded.secure_url;
      product.imagePublicId = uploaded.public_id;
      await product.save();
      migrated += 1;
      console.log(`[Cloudinary] Migrated "${product.name}" -> ${uploaded.public_id}`);
    } catch (err) {
      failed += 1;
      console.error(`[Cloudinary] Failed "${product.name}": ${err.message}`);
    }
  }

  console.log(JSON.stringify({ total: products.length, migrated, skipped, failed }));
  await mongoose.disconnect();
  if (failed > 0) process.exitCode = 1;
}

migrate().catch((err) => {
  console.error('[Migration Error]', err.message);
  process.exit(1);
});
