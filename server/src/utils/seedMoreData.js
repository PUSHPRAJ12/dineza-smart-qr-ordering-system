import crypto from 'crypto';
import mongoose from 'mongoose';
import env from '../config/env.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Table from '../models/Table.js';
import Order from '../models/Order.js';

const EXTRA_CATEGORIES = [
  { name: 'Starters', slug: 'starters', emoji: '🥟', description: 'Crisp small plates & shareables' },
  { name: 'Wood-Fired Pizza', slug: 'pizzas', emoji: '🍕', description: 'Hand-stretched sourdough crusts' },
  { name: 'Signature Mains', slug: 'mains', emoji: '🍛', description: 'Hearty chef-crafted bowls & curries' },
  { name: 'Artisan Burgers', slug: 'burgers', emoji: '🍔', description: 'Brioche buns & seared patties' },
  { name: 'Pasta & Risotto', slug: 'pasta', emoji: '🍝', description: 'Fresh egg pasta & slow-simmered sauces' },
  { name: 'Sushi & Asian', slug: 'asian', emoji: '🍣', description: 'Hand-rolled maki & umami bowls' },
  { name: 'Beverages', slug: 'beverages', emoji: '🥤', description: 'Craft coolers & zero-proof spritzers' },
  { name: 'Desserts', slug: 'desserts', emoji: '🍰', description: 'Small-batch tarts & gelato' },
];

const EXTRA_PRODUCTS = (catMap) => [
  {
    name: 'Burrata & Heirloom Bruschetta',
    categoryId: catMap['starters'],
    price: 340,
    prepTime: '9 min',
    rating: 4.9,
    isVeg: true,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: ['Mild'],
    tagline: 'Creamy Puglia burrata, charred sourdough, basil pesto & aged balsamic.',
    description:
      'Vine-ripened heirloom tomatoes marinated in cold-pressed olive oil and garlic, crowned with fresh burrata on wood-charred sourdough.',
    sizes: [
      { id: 'regular', label: '3 Pieces', priceDelta: 0 },
      { id: 'share', label: '6 Pieces', priceDelta: 220 },
    ],
    addons: [{ id: 'prosciutto-crisp', label: 'Extra Balsamic Glaze', price: 35 }],
    icon: '🥖',
  },
  {
    name: 'Margherita di Bufala',
    categoryId: catMap['pizzas'],
    price: 390,
    prepTime: '12 min',
    rating: 4.8,
    isVeg: true,
    isFeatured: false,
    isAvailable: true,
    spiceOptions: ['Mild'],
    tagline: 'San Marzano tomatoes, buffalo mozzarella, sweet basil & EVOO.',
    description:
      'Classic Neapolitan-style sourdough pizza blistered at 450°C with creamy buffalo mozzarella and aromatic basil leaves.',
    sizes: [
      { id: 'regular', label: 'Regular (9")', priceDelta: 0 },
      { id: 'large', label: 'Large (12")', priceDelta: 150 },
    ],
    addons: [{ id: 'extra-bufala', label: 'Extra Buffalo Mozzarella', price: 90 }],
    icon: '🍕',
  },
  {
    name: 'Wild Mushroom Truffle Risotto',
    categoryId: catMap['pasta'],
    price: 460,
    prepTime: '18 min',
    rating: 4.9,
    isVeg: true,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: ['Mild', 'Medium'],
    tagline: 'Acquerello carnaroli rice, porcini stock, parmigiano & truffle butter.',
    description:
      'Slow-simmered Italian carnaroli rice finished with wild porcini mushrooms, 24-month Parmigiano-Reggiano, and aromatic black truffle butter.',
    sizes: [
      { id: 'regular', label: 'Regular Bowl', priceDelta: 0 },
      { id: 'large', label: 'Chef Portion', priceDelta: 140 },
    ],
    addons: [{ id: 'garlic-bread', label: 'Herb Garlic Ciabatta', price: 65 }],
    icon: '🍚',
  },
  {
    name: 'Cacio e Pepe Tagliatelle',
    categoryId: catMap['pasta'],
    price: 380,
    prepTime: '13 min',
    rating: 4.7,
    isVeg: true,
    isFeatured: false,
    isAvailable: true,
    spiceOptions: ['Medium'],
    tagline: 'Handmade egg ribbons, toasted Tellicherry pepper & Pecorino Romano.',
    description:
      'Silky handmade tagliatelle emulsified in aged Pecorino Romano crema and freshly cracked black peppercorns.',
    sizes: [{ id: 'regular', label: 'Standard Plate', priceDelta: 0 }],
    addons: [{ id: 'truffle-shave', label: 'Truffle Oil Finish', price: 70 }],
    icon: '🍝',
  },
  {
    name: 'Spicy Salmon Dragon Roll',
    categoryId: catMap['asian'],
    price: 520,
    prepTime: '14 min',
    rating: 4.9,
    isVeg: false,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: ['Medium', 'Fiery'],
    tagline: 'Atlantic salmon, avocado, crispy tempura crunch & sriracha mayo.',
    description:
      '8-piece hand-rolled uramaki topped with torched salmon slices, sesame-soy glaze, tobiko, and spicy kewpie drizzle.',
    sizes: [
      { id: 'regular', label: '8 Pieces', priceDelta: 0 },
      { id: 'platter', label: '12 Pieces', priceDelta: 210 },
    ],
    addons: [{ id: 'edamame', label: 'Salted Edamame Side', price: 110 }],
    icon: '🍣',
  },
  {
    name: 'Smoked Cheddar Brisket Burger',
    categoryId: catMap['burgers'],
    price: 410,
    prepTime: '14 min',
    rating: 4.8,
    isVeg: false,
    isFeatured: false,
    isAvailable: true,
    spiceOptions: ['Mild', 'Medium'],
    tagline: 'Slow-braised beef brisket, aged cheddar, caramelized onions & brioche.',
    description:
      'Tender 10-hour smoked brisket layered over a seared patty with sharp cheddar, house pickles, and smoky bourbon glaze.',
    sizes: [
      { id: 'single', label: 'Burger Only', priceDelta: 0 },
      { id: 'combo', label: 'Meal (+ Fries & Drink)', priceDelta: 140 },
    ],
    addons: [{ id: 'bacon-jam', label: 'Maple Onion Jam', price: 65 }],
    icon: '🍔',
  },
  {
    name: 'Iced Espresso Tonic',
    categoryId: catMap['beverages'],
    price: 195,
    prepTime: '4 min',
    rating: 4.8,
    isVeg: true,
    isFeatured: false,
    isAvailable: true,
    spiceOptions: [],
    tagline: 'Double-shot single origin espresso, botanical tonic & charred rosemary.',
    description:
      'Bright floral espresso poured gently over chilled artisanal tonic water with a twist of Valencia orange peel.',
    sizes: [{ id: 'regular', label: '320 ml Tall Glass', priceDelta: 0 }],
    addons: [{ id: 'extra-shot', label: 'Extra Espresso Shot', price: 50 }],
    icon: '☕',
  },
  {
    name: 'Pistachio Tiramisu',
    categoryId: catMap['desserts'],
    price: 295,
    prepTime: '5 min',
    rating: 4.9,
    isVeg: true,
    isFeatured: true,
    isAvailable: true,
    spiceOptions: [],
    tagline: 'Espresso-soaked savoiardi, mascarpone whip & Bronte pistachio praline.',
    description:
      'Feather-light mascarpone mousse layered with espresso-drenched ladyfingers and crushed roasted Sicilian pistachios.',
    sizes: [{ id: 'regular', label: 'Classic Jar', priceDelta: 0 }],
    addons: [{ id: 'extra-pistachio', label: 'Pistachio Crunch Topping', price: 45 }],
    icon: '🍮',
  },
];

const EXTRA_TABLES = [
  { tableNumber: 'T-07', seats: 2, area: 'Window Booth', status: 'active' },
  { tableNumber: 'T-08', seats: 4, area: 'Garden Patio', status: 'active' },
  { tableNumber: 'T-09', seats: 6, area: 'Main Hall', status: 'active' },
  { tableNumber: 'T-10', seats: 8, area: 'Private Alcove', status: 'inactive' },
];

const EXTRA_ORDERS = [
  {
    orderCode: 'ORD-1049',
    tableNumber: 'T-08',
    customerName: 'Vikram Mehta',
    diningMode: 'dine-in',
    paymentMethod: 'upi',
    status: 'placed',
    estimatedMinutes: 15,
    items: [
      {
        dishId: 'extra-5',
        name: 'Spicy Salmon Dragon Roll',
        icon: '🍣',
        isVeg: false,
        unitPrice: 520,
        quantity: 2,
        selectedSize: { id: 'regular', label: '8 Pieces', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Medium',
        notes: 'Extra wasabi on side',
      },
      {
        dishId: 'extra-7',
        name: 'Iced Espresso Tonic',
        icon: '☕',
        isVeg: true,
        unitPrice: 195,
        quantity: 2,
        selectedSize: { id: 'regular', label: '320 ml Tall Glass', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: '',
        notes: '',
      },
    ],
    totals: { subtotal: 1430, discount: 0, tax: 72, total: 1502 },
  },
  {
    orderCode: 'ORD-1048',
    tableNumber: 'T-09',
    customerName: 'Kavya Iyer',
    diningMode: 'dine-in',
    paymentMethod: 'card',
    status: 'preparing',
    estimatedMinutes: 18,
    items: [
      {
        dishId: 'extra-3',
        name: 'Wild Mushroom Truffle Risotto',
        icon: '🍚',
        isVeg: true,
        unitPrice: 460,
        quantity: 2,
        selectedSize: { id: 'regular', label: 'Regular Bowl', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Mild',
        notes: '',
      },
      {
        dishId: 'extra-8',
        name: 'Pistachio Tiramisu',
        icon: '🍮',
        isVeg: true,
        unitPrice: 295,
        quantity: 2,
        selectedSize: { id: 'regular', label: 'Classic Jar', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: '',
        notes: 'Serve after mains',
      },
    ],
    totals: { subtotal: 1510, discount: 0, tax: 76, total: 1586 },
  },
  {
    orderCode: 'ORD-1047',
    tableNumber: 'T-07',
    customerName: 'Devansh Kapoor',
    diningMode: 'dine-in',
    paymentMethod: 'upi',
    status: 'ready',
    estimatedMinutes: 12,
    items: [
      {
        dishId: 'extra-1',
        name: 'Burrata & Heirloom Bruschetta',
        icon: '🥖',
        isVeg: true,
        unitPrice: 340,
        quantity: 1,
        selectedSize: { id: 'regular', label: '3 Pieces', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Mild',
        notes: '',
      },
      {
        dishId: 'extra-4',
        name: 'Cacio e Pepe Tagliatelle',
        icon: '🍝',
        isVeg: true,
        unitPrice: 380,
        quantity: 1,
        selectedSize: { id: 'regular', label: 'Standard Plate', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Medium',
        notes: '',
      },
    ],
    totals: { subtotal: 720, discount: 0, tax: 36, total: 756 },
  },
  {
    orderCode: 'ORD-1046',
    tableNumber: 'T-01',
    customerName: 'Nisha Kulkarni',
    diningMode: 'dine-in',
    paymentMethod: 'counter',
    status: 'served',
    estimatedMinutes: 14,
    items: [
      {
        dishId: 'extra-6',
        name: 'Smoked Cheddar Brisket Burger',
        icon: '🍔',
        isVeg: false,
        unitPrice: 410,
        quantity: 2,
        selectedSize: { id: 'single', label: 'Burger Only', priceDelta: 0 },
        selectedAddons: [],
        spiceLevel: 'Medium',
        notes: '',
      },
    ],
    totals: { subtotal: 820, discount: 0, tax: 41, total: 861 },
  },
];

async function runSeedMore() {
  await mongoose.connect(env.mongoUri);
  console.log('[Seed+] Connected to MongoDB');

  const catMap = {};
  for (const cat of EXTRA_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
    catMap[cat.slug] = doc._id;
  }
  console.log(`[Seed+] Categories synced: ${Object.keys(catMap).length}`);

  let addedProducts = 0;
  for (const prod of EXTRA_PRODUCTS(catMap)) {
    const exists = await Product.findOne({ name: prod.name });
    if (!exists) {
      await Product.create(prod);
      addedProducts++;
    }
  }
  console.log(`[Seed+] Added ${addedProducts} new products.`);

  let addedTables = 0;
  for (const t of EXTRA_TABLES) {
    const exists = await Table.findOne({ tableNumber: t.tableNumber });
    if (!exists) {
      await Table.create({ ...t, qrToken: crypto.randomBytes(12).toString('hex') });
      addedTables++;
    }
  }
  console.log(`[Seed+] Added ${addedTables} new tables.`);

  let addedOrders = 0;
  for (const ord of EXTRA_ORDERS) {
    const exists = await Order.findOne({ orderCode: ord.orderCode });
    if (!exists) {
      await Order.create(ord);
      addedOrders++;
    }
  }
  console.log(`[Seed+] Added ${addedOrders} new orders.`);

  await mongoose.disconnect();
  console.log('[Seed+] Done.');
}

runSeedMore().catch((err) => {
  console.error('[Seed+] Error:', err);
  process.exit(1);
});
