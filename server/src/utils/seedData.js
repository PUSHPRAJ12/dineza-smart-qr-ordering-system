import crypto from 'crypto';
import mongoose from 'mongoose';
import env from '../config/env.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Table from '../models/Table.js';
import Order from '../models/Order.js';

const SEED_CATEGORIES = [
  { name: 'Starters', slug: 'starters', emoji: '🥟', description: 'Crisp small plates & shareables' },
  { name: 'Wood-Fired Pizza', slug: 'pizzas', emoji: '🍕', description: 'Hand-stretched sourdough crusts' },
  { name: 'Signature Mains', slug: 'mains', emoji: '🍛', description: 'Hearty chef-crafted bowls & curries' },
  { name: 'Artisan Burgers', slug: 'burgers', emoji: '🍔', description: 'Brioche buns & seared patties' },
  { name: 'Beverages', slug: 'beverages', emoji: '🥤', description: 'Craft coolers & zero-proof spritzers' },
  { name: 'Desserts', slug: 'desserts', emoji: '🍰', description: 'Small-batch tarts & gelato' },
];

const buildProducts = (catMap) => [
  {
    name: 'Truffle Mushroom Flatbread',
    categoryId: catMap['pizzas'],
    price: 420,
    prepTime: '14 min',
    rating: 4.9,
    isVeg: true,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: ['Mild', 'Medium'],
    tagline: 'Wild mushrooms, roasted garlic cream, aged mozzarella & thyme oil.',
    description:
      'Hand-stretched sourdough crust baked in our stone deck oven, topped with roasted cremini mushrooms, mascarpone garlic cream, and fresh micro-thyme.',
    sizes: [
      { id: 'regular', label: 'Regular (9")', priceDelta: 0 },
      { id: 'large', label: 'Large (12")', priceDelta: 160 },
    ],
    addons: [
      { id: 'extra-cheese', label: 'Extra Burrata', price: 95 },
      { id: 'truffle-drizzle', label: 'White Truffle Drizzle', price: 75 },
    ],
    accent: 'from-amber-100 to-orange-200',
    icon: '🍕',
  },
  {
    name: 'Crispy Lotus Stem & Honey Chili',
    categoryId: catMap['starters'],
    price: 280,
    prepTime: '10 min',
    rating: 4.8,
    isVeg: true,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: ['Mild', 'Medium', 'Fiery'],
    tagline: 'Wok-tossed crispy lotus chips glazed with smoked wildflower honey.',
    description:
      'Thinly sliced lotus root flash-fried to golden crunch and tossed with roasted sesame, spring scallions, and house-fermented chili glaze.',
    sizes: [
      { id: 'regular', label: 'Standard Bowl', priceDelta: 0 },
      { id: 'share', label: 'Sharing Platter', priceDelta: 140 },
    ],
    addons: [{ id: 'sesame-dip', label: 'Toasted Sesame Mayo', price: 45 }],
    accent: 'from-orange-100 to-rose-200',
    icon: '🥢',
  },
  {
    name: 'Smoked Pepperoni & Hot Honey',
    categoryId: catMap['pizzas'],
    price: 490,
    prepTime: '15 min',
    rating: 4.9,
    isVeg: false,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: ['Medium', 'Fiery'],
    tagline: 'San Marzano tomato sauce, cupped pepperoni, fior di latte & chili honey.',
    description:
      'Our #1 bestseller. Crisp-edged sourdough crust layered with crushed Italian tomatoes, double pepperoni, basil leaves, and house-infused chili honey.',
    sizes: [
      { id: 'regular', label: 'Regular (9")', priceDelta: 0 },
      { id: 'large', label: 'Large (12")', priceDelta: 180 },
    ],
    addons: [
      { id: 'extra-pep', label: 'Double Pepperoni', price: 110 },
      { id: 'garlic-dip', label: 'Roasted Garlic Aioli', price: 45 },
    ],
    accent: 'from-red-100 to-orange-200',
    icon: '🍕',
  },
  {
    name: 'Chargrilled Paneer Tikka Bowl',
    categoryId: catMap['mains'],
    price: 360,
    prepTime: '16 min',
    rating: 4.7,
    isVeg: true,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: ['Mild', 'Medium', 'Fiery'],
    tagline: 'Tandoor-smoked cottage cheese over saffron jeera rice & makhani jus.',
    description:
      'Malai paneer marinated for 12 hours in hung curd and Kashmiri spices, served alongside fragrant basmati rice, pickled shallots, and velvety tomato makhani.',
    sizes: [
      { id: 'regular', label: 'Single Bowl', priceDelta: 0 },
      { id: 'large', label: 'Chef Feast Bowl', priceDelta: 120 },
    ],
    addons: [{ id: 'butter-naan', label: 'Garlic Butter Naan', price: 70 }],
    accent: 'from-yellow-100 to-amber-200',
    icon: '🍛',
  },
  {
    name: 'Peri-Peri Chicken Smash Burger',
    categoryId: catMap['burgers'],
    price: 340,
    prepTime: '12 min',
    rating: 4.8,
    isVeg: false,
    isFeatured: false,
    isAvailable: true,
    spiceOptions: ['Mild', 'Medium', 'Fiery'],
    tagline: 'Double seared chicken patty, aged cheddar, pickled jalapeño & brioche.',
    description:
      'Juicy seared chicken patties glazed in citrus peri-peri butter, layered with melted cheddar, crisp iceberg, and smoky chipotle mayo inside toasted brioche.',
    sizes: [
      { id: 'single', label: 'Burger Only', priceDelta: 0 },
      { id: 'combo', label: 'Meal (+ Fries & Soda)', priceDelta: 130 },
    ],
    addons: [{ id: 'truffle-fries', label: 'Upgrade to Truffle Fries', price: 85 }],
    accent: 'from-amber-100 to-yellow-200',
    icon: '🍔',
  },
  {
    name: 'Butter Garlic Prawns & Sourdough',
    categoryId: catMap['starters'],
    price: 440,
    prepTime: '11 min',
    rating: 4.8,
    isVeg: false,
    isFeatured: false,
    isAvailable: false, // Inactive demo item
    spiceOptions: ['Mild', 'Medium'],
    tagline: 'Pan-seared tiger prawns in browned garlic herb butter with crusty toast.',
    description:
      'Fresh tiger prawns sautéed in sizzling Normandy butter, confit garlic, lemon zest, and parsley, paired with two charred sourdough slices.',
    sizes: [
      { id: 'regular', label: '6 Pieces', priceDelta: 0 },
      { id: 'large', label: '10 Pieces', priceDelta: 190 },
    ],
    addons: [{ id: 'extra-bread', label: 'Extra Sourdough Toast', price: 60 }],
    accent: 'from-rose-100 to-amber-100',
    icon: '🍤',
  },
  {
    name: 'Yuzu Mint Cooler',
    categoryId: catMap['beverages'],
    price: 165,
    prepTime: '4 min',
    rating: 4.9,
    isVeg: true,
    isFeatured: false,
    isAvailable: true,
    spiceOptions: [],
    tagline: 'Sparkling Japanese yuzu citrus, garden mint & crushed ice.',
    description:
      'Crisp and refreshing zero-proof cooler crafted with aromatic yuzu juice, hand-muddled mint leaves, and chilled sparkling soda.',
    sizes: [
      { id: 'regular', label: '350 ml Glass', priceDelta: 0 },
      { id: 'pitcher', label: 'Table Pitcher (1L)', priceDelta: 220 },
    ],
    addons: [{ id: 'chia', label: 'Basil Seeds Boost', price: 25 }],
    accent: 'from-emerald-100 to-teal-200',
    icon: '🥤',
  },
  {
    name: 'Belgian Chocolate Hazelnut Tart',
    categoryId: catMap['desserts'],
    price: 245,
    prepTime: '6 min',
    rating: 4.9,
    isVeg: true,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: [],
    tagline: '70% dark chocolate ganache, toasted Piedmont hazelnuts & sea salt.',
    description:
      'Silky dark chocolate ganache set in a crisp cocoa butter pastry shell, finished with roasted hazelnut praline and Maldon flaky salt.',
    sizes: [
      { id: 'slice', label: 'Single Tart', priceDelta: 0 },
      { id: 'ala-mode', label: 'With Vanilla Gelato', priceDelta: 80 },
    ],
    addons: [{ id: 'hot-fudge', label: 'Warm Espresso Fudge', price: 55 }],
    accent: 'from-stone-200 to-amber-200',
    icon: '🍰',
  },
];

const SEED_TABLES = [
  { tableNumber: 'T-01', seats: 2, area: 'Window Booth', status: 'active' },
  { tableNumber: 'T-02', seats: 4, area: 'Main Hall', status: 'active' },
  { tableNumber: 'T-03', seats: 4, area: 'Main Hall', status: 'inactive' },
  { tableNumber: 'T-04', seats: 4, area: 'Center Lounge', status: 'active' },
  { tableNumber: 'T-05', seats: 6, area: 'Garden Patio', status: 'active' },
  { tableNumber: 'T-06', seats: 8, area: 'Private Alcove', status: 'inactive' },
];

const SEED_ORDERS = [
  {
    orderCode: 'ORD-1045',
    tableNumber: 'T-04',
    customerName: 'Aarav Sharma',
    diningMode: 'dine-in',
    paymentMethod: 'upi',
    status: 'preparing',
    estimatedMinutes: 14,
    items: [
      {
        dishId: 'seed-1',
        name: 'Truffle Mushroom Flatbread',
        icon: '🍕',
        isVeg: true,
        unitPrice: 420,
        quantity: 1,
        selectedSize: { id: 'regular', label: 'Regular (9")', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Mild',
        notes: 'Extra crispy',
      },
      {
        dishId: 'seed-7',
        name: 'Yuzu Mint Cooler',
        icon: '🥤',
        isVeg: true,
        unitPrice: 165,
        quantity: 2,
        selectedSize: { id: 'regular', label: '350 ml Glass', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: '',
        notes: '',
      },
    ],
    totals: { subtotal: 750, discount: 0, tax: 38, total: 788 },
  },
  {
    orderCode: 'ORD-1044',
    tableNumber: 'T-02',
    customerName: 'Meera Nair',
    diningMode: 'dine-in',
    paymentMethod: 'card',
    status: 'placed',
    estimatedMinutes: 15,
    items: [
      {
        dishId: 'seed-3',
        name: 'Smoked Pepperoni & Hot Honey',
        icon: '🍕',
        isVeg: false,
        unitPrice: 490,
        quantity: 2,
        selectedSize: { id: 'regular', label: 'Regular (9")', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Medium',
        notes: '',
      },
    ],
    totals: { subtotal: 980, discount: 0, tax: 49, total: 1029 },
  },
  {
    orderCode: 'ORD-1043',
    tableNumber: 'T-05',
    customerName: 'Rohan Verma',
    diningMode: 'dine-in',
    paymentMethod: 'upi',
    status: 'ready',
    estimatedMinutes: 12,
    items: [
      {
        dishId: 'seed-4',
        name: 'Chargrilled Paneer Tikka Bowl',
        icon: '🍛',
        isVeg: true,
        unitPrice: 360,
        quantity: 2,
        selectedSize: { id: 'regular', label: 'Single Bowl', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Medium',
        notes: '',
      },
      {
        dishId: 'seed-8',
        name: 'Belgian Chocolate Hazelnut Tart',
        icon: '🍰',
        isVeg: true,
        unitPrice: 245,
        quantity: 1,
        selectedSize: { id: 'slice', label: 'Single Tart', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: '',
        notes: '',
      },
    ],
    totals: { subtotal: 965, discount: 0, tax: 48, total: 1013 },
  },
  {
    orderCode: 'ORD-1042',
    tableNumber: 'T-01',
    customerName: 'Ananya Gupta',
    diningMode: 'dine-in',
    paymentMethod: 'counter',
    status: 'served',
    estimatedMinutes: 10,
    items: [
      {
        dishId: 'seed-2',
        name: 'Crispy Lotus Stem & Honey Chili',
        icon: '🥢',
        isVeg: true,
        unitPrice: 280,
        quantity: 1,
        selectedSize: { id: 'regular', label: 'Standard Bowl', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Fiery',
        notes: '',
      },
      {
        dishId: 'seed-5',
        name: 'Peri-Peri Chicken Smash Burger',
        icon: '🍔',
        isVeg: false,
        unitPrice: 340,
        quantity: 1,
        selectedSize: { id: 'single', label: 'Burger Only', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Medium',
        notes: '',
      },
    ],
    totals: { subtotal: 620, discount: 0, tax: 31, total: 651 },
  },
];

async function runSeed() {
  if (!env.mongoUri) {
    console.error('MONGO_URI is missing in server/.env');
    process.exit(1);
  }

  await mongoose.connect(env.mongoUri);
  console.log('[Seed] Connected to MongoDB:', env.mongoUri);

  // Clear and insert fresh sample data if empty (or upsert cleanly)
  const existingCats = await Category.countDocuments();
  let catMap = {};

  if (existingCats === 0) {
    const insertedCats = await Category.insertMany(SEED_CATEGORIES);
    insertedCats.forEach((c) => {
      catMap[c.slug] = c._id;
    });
    console.log(`[Seed] Inserted ${insertedCats.length} categories.`);
  } else {
    const cats = await Category.find({});
    cats.forEach((c) => {
      catMap[c.slug] = c._id;
    });
    console.log(`[Seed] Categories already exist (${existingCats}).`);
  }

  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0) {
    const productsToInsert = buildProducts(catMap);
    const insertedProds = await Product.insertMany(productsToInsert);
    console.log(`[Seed] Inserted ${insertedProds.length} products.`);
  } else {
    console.log(`[Seed] Products already exist (${existingProducts}).`);
  }

  const existingTables = await Table.countDocuments();
  if (existingTables === 0) {
    const tablesToInsert = SEED_TABLES.map((t) => ({
      ...t,
      qrToken: crypto.randomBytes(12).toString('hex'),
    }));
    const insertedTables = await Table.insertMany(tablesToInsert);
    console.log(`[Seed] Inserted ${insertedTables.length} tables.`);
  } else {
    console.log(`[Seed] Tables already exist (${existingTables}).`);
  }

  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0) {
    const insertedOrders = await Order.insertMany(SEED_ORDERS);
    console.log(`[Seed] Inserted ${insertedOrders.length} orders.`);
  } else {
    console.log(`[Seed] Orders already exist (${existingOrders}).`);
  }

  await mongoose.disconnect();
  console.log('[Seed] Completed.');
}

runSeed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
