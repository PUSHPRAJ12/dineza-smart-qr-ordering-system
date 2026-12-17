import mongoose from 'mongoose';
import env from '../config/env.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

const EXTRA_CATEGORIES = [
  { name: 'Indian Curries & Biryani', slug: 'indian', emoji: '🍛', description: 'Slow-cooked curries, biryanis & breads' },
  { name: 'Tandoor & Kebabs', slug: 'tandoor', emoji: '🔥', description: 'Charcoal-grilled skewers & platters' },
];

const IMG = {
  pizza1: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
  pizza2: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80',
  pizza3: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80',
  pizza4: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80',
  pizza5: 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=900&q=80',
  starter1: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
  starter2: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80',
  starter3: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=80',
  starter4: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',
  starter5: 'https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=900&q=80',
  burger1: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
  burger2: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80',
  burger3: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=900&q=80',
  burger4: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=900&q=80',
  pasta1: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80',
  pasta2: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80',
  pasta3: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=900&q=80',
  pasta4: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80',
  asian1: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80',
  asian2: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80',
  asian3: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=80',
  asian4: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80',
  main1: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  main2: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
  main3: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80',
  main4: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
  indian1: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80',
  indian2: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
  indian3: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80',
  indian4: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80',
  tandoor1: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80',
  tandoor2: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80',
  bev1: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
  bev2: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
  bev3: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80',
  bev4: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=80',
  des1: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
  des2: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80',
  des3: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80',
  des4: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=80',
};

const ADDON_SETS = {
  pizza: [
    { id: 'extra-mozz', label: 'Extra Fior di Latte Mozzarella', price: 85 },
    { id: 'stuffed-crust', label: 'Roasted Garlic Cheese Crust', price: 110 },
    { id: 'jalapeno-olives', label: 'Jalapeños & Kalamata Olives', price: 55 },
    { id: 'chili-oil-dip', label: 'Calabrian Chili Honey Dip', price: 45 },
  ],
  starter: [
    { id: 'truffle-aioli', label: 'Black Truffle Aioli Dip', price: 55 },
    { id: 'chipotle-dip', label: 'Smoked Chipotle Ranch', price: 45 },
    { id: 'extra-herb-bread', label: 'Toasted Herb Sourdough (2 pcs)', price: 70 },
  ],
  burger: [
    { id: 'double-cheese', label: 'Extra Aged Cheddar Slice', price: 50 },
    { id: 'peri-fries', label: 'Side of Peri-Peri Fries', price: 110 },
    { id: 'caramel-onion', label: 'Balsamic Caramelized Onions', price: 40 },
    { id: 'jalapeno-pop', label: 'Crispy Jalapeño Crunch', price: 45 },
  ],
  pasta: [
    { id: 'parmesan-snow', label: '24-Month Aged Parmigiano', price: 75 },
    { id: 'garlic-focaccia', label: 'Warm Rosemary Focaccia (2 pcs)', price: 85 },
    { id: 'roasted-broccoli', label: 'Charred Broccoli & Confit Garlic', price: 65 },
  ],
  asian: [
    { id: 'crispy-gyoza', label: '2x Pan-Seared Veg Gyoza', price: 120 },
    { id: 'spicy-mayo', label: 'Yuzu Sriracha Dip', price: 40 },
    { id: 'soft-egg', label: 'Marinated Ajitama Ramen Egg', price: 65 },
    { id: 'extra-chilli-oil', label: 'House Crispy Chili Oil', price: 45 },
  ],
  indian: [
    { id: 'garlic-naan', label: 'Extra Butter Garlic Naan', price: 75 },
    { id: 'burani-raita', label: 'Roasted Garlic Boondi Raita', price: 65 },
    { id: 'extra-ghee', label: 'Desi Cow Ghee Tadka Drizzle', price: 55 },
    { id: 'mint-chutney', label: 'Fresh Mint & Laccha Onion', price: 35 },
  ],
  tandoor: [
    { id: 'rumali-roti', label: 'Hand-Tossed Rumali Roti', price: 55 },
    { id: 'mint-yogurt', label: 'Tandoori Mint Yogurt Dip', price: 40 },
    { id: 'charred-pineapple', label: 'Spiced Charred Pineapple Skewers', price: 70 },
  ],
  beverage: [
    { id: 'boba-pearls', label: 'Popping Yuzu Boba Pearls', price: 60 },
    { id: 'espresso-shot', label: 'Extra Arabica Espresso Shot', price: 55 },
    { id: 'mint-lime-fizz', label: 'Less Ice & Extra Fresh Lime', price: 20 },
  ],
  dessert: [
    { id: 'vanilla-gelato', label: 'Madagascar Vanilla Gelato Scoop', price: 95 },
    { id: 'warm-fudge', label: 'Warm Belgian Chocolate Pour', price: 75 },
    { id: 'roasted-hazelnuts', label: 'Caramelized Piedmont Hazelnuts', price: 60 },
  ],
};

const SIZE_SETS = {
  pizza: [
    { id: 'regular', label: 'Regular (9")', priceDelta: 0 },
    { id: 'medium', label: 'Artisan (11")', priceDelta: 120 },
    { id: 'large', label: 'Family (13")', priceDelta: 210 },
  ],
  portion: [
    { id: 'regular', label: 'Single Portion', priceDelta: 0 },
    { id: 'large', label: 'Chef Sharing Bowl', priceDelta: 140 },
  ],
  burger: [
    { id: 'single', label: 'Single Patty', priceDelta: 0 },
    { id: 'double', label: 'Double Stack + Fries', priceDelta: 150 },
  ],
  indian: [
    { id: 'half', label: 'Half (Serves 1)', priceDelta: 0 },
    { id: 'full', label: 'Full Handi (Serves 2)', priceDelta: 180 },
  ],
  tandoor: [
    { id: 'half', label: '6 Pieces', priceDelta: 0 },
    { id: 'full', label: '10 Pieces Platter', priceDelta: 190 },
  ],
  beverage: [
    { id: 'regular', label: 'Tall (330 ml)', priceDelta: 0 },
    { id: 'large', label: 'Pitcher (600 ml)', priceDelta: 90 },
  ],
  dessert: [
    { id: 'single', label: 'Individual Slice', priceDelta: 0 },
    { id: 'duo', label: 'Duo Tasting Plate', priceDelta: 150 },
  ],
};

const NEW_DISHES = [
  // Starters (6 new)
  { name: 'Truffle Parmesan Arancini', cat: 'starters', price: 310, isVeg: true, prepTime: '12 min', rating: 4.8, img: IMG.starter1, sizes: SIZE_SETS.portion, addons: ADDON_SETS.starter, spice: ['Mild', 'Medium'], tagline: 'Crisp saffron risotto spheres with molten fontina & truffle mayo.' },
  { name: 'Korean Gochujang Cauliflower', cat: 'starters', price: 290, isVeg: true, prepTime: '11 min', rating: 4.7, img: IMG.starter4, sizes: SIZE_SETS.portion, addons: ADDON_SETS.starter, spice: ['Medium', 'Spicy'], tagline: 'Crispy florets glazed in sweet-spicy sesame gochujang.' },
  { name: 'Loaded Mezze Hummus Platter', cat: 'starters', price: 340, isVeg: true, prepTime: '10 min', rating: 4.9, img: IMG.starter5, sizes: SIZE_SETS.portion, addons: ADDON_SETS.starter, spice: ['Mild'], tagline: 'Whipped chickpea hummus, roasted peppers, olives & warm pita.' },
  { name: 'Cajun Spiced Calamari Rings', cat: 'starters', price: 390, isVeg: false, prepTime: '12 min', rating: 4.8, img: IMG.starter3, sizes: SIZE_SETS.portion, addons: ADDON_SETS.starter, spice: ['Medium', 'Spicy'], tagline: 'Flash-fried tender calamari with charred lemon tartare.' },
  { name: 'Crispy Chicken Karaage Bites', cat: 'starters', price: 360, isVeg: false, prepTime: '13 min', rating: 4.9, img: IMG.starter1, sizes: SIZE_SETS.portion, addons: ADDON_SETS.asian, spice: ['Mild', 'Medium', 'Fiery'], tagline: 'Ginger-soy marinated chicken morsels with togarashi mayo.' },
  { name: 'Avocado & Mango Tartare Toast', cat: 'starters', price: 320, isVeg: true, prepTime: '9 min', rating: 4.7, img: IMG.starter2, sizes: SIZE_SETS.portion, addons: ADDON_SETS.starter, spice: ['Mild'], tagline: 'Charred sourdough topped with chili-lime avocado & pickled shallots.' },

  // Wood-Fired Pizza (5 new)
  { name: 'Four Cheese Quattro Formaggi', cat: 'pizzas', price: 460, isVeg: true, prepTime: '14 min', rating: 4.9, img: IMG.pizza4, sizes: SIZE_SETS.pizza, addons: ADDON_SETS.pizza, spice: ['Mild'], tagline: 'Mozzarella, gorgonzola, aged parmesan & scamorza on sourdough.' },
  { name: 'Pesto Burrata & Pinenut Pizza', cat: 'pizzas', price: 490, isVeg: true, prepTime: '15 min', rating: 4.9, img: IMG.pizza2, sizes: SIZE_SETS.pizza, addons: ADDON_SETS.pizza, spice: ['Mild'], tagline: 'Basil pesto base crowned with fresh creamy burrata & cherry tomatoes.' },
  { name: 'Smoky BBQ Chicken Flatbread', cat: 'pizzas', price: 480, isVeg: false, prepTime: '15 min', rating: 4.8, img: IMG.pizza5, sizes: SIZE_SETS.pizza, addons: ADDON_SETS.pizza, spice: ['Mild', 'Medium'], tagline: 'Chargrilled chicken, red onions, cilantro & hickory barbecue glaze.' },
  { name: 'Peri-Peri Paneer Tikka Pizza', cat: 'pizzas', price: 450, isVeg: true, prepTime: '14 min', rating: 4.8, img: IMG.pizza1, sizes: SIZE_SETS.pizza, addons: ADDON_SETS.pizza, spice: ['Medium', 'Spicy'], tagline: 'Spiced tandoori cottage cheese, bell peppers & mint drizzle.' },
  { name: 'Diavola Spicy Lamb Salami', cat: 'pizzas', price: 540, isVeg: false, prepTime: '15 min', rating: 4.9, img: IMG.pizza3, sizes: SIZE_SETS.pizza, addons: ADDON_SETS.pizza, spice: ['Medium', 'Fiery'], tagline: 'Crushed San Marzano tomatoes, spicy cured salami & chili oil.' },

  // Signature Mains (5 new)
  { name: 'Herb-Crusted Atlantic Salmon', cat: 'mains', price: 680, isVeg: false, prepTime: '18 min', rating: 4.9, img: IMG.main3, sizes: SIZE_SETS.portion, addons: ADDON_SETS.pasta, spice: ['Mild'], tagline: 'Pan-seared salmon fillet with lemon caper butter & garlic mash.' },
  { name: 'Mediterranean Quinoa Power Bowl', cat: 'mains', price: 380, isVeg: true, prepTime: '12 min', rating: 4.8, img: IMG.main1, sizes: SIZE_SETS.portion, addons: ADDON_SETS.starter, spice: ['Mild', 'Medium'], tagline: 'Roasted zucchini, falafel, feta crumble & tahini citrus dressing.' },
  { name: 'Roast Garlic Herb Half Chicken', cat: 'mains', price: 560, isVeg: false, prepTime: '20 min', rating: 4.9, img: IMG.main4, sizes: SIZE_SETS.portion, addons: ADDON_SETS.burger, spice: ['Mild', 'Medium'], tagline: 'Slow-roasted free-range chicken with rosemary jus & baby potatoes.' },
  { name: 'Grilled Halloumi & Harvest Bowl', cat: 'mains', price: 410, isVeg: true, prepTime: '13 min', rating: 4.7, img: IMG.main2, sizes: SIZE_SETS.portion, addons: ADDON_SETS.starter, spice: ['Mild'], tagline: 'Seared halloumi slices, charred corn, wild rice & honey mustard.' },
  { name: 'Chimichurri Tenderloin Steak', cat: 'mains', price: 740, isVeg: false, prepTime: '20 min', rating: 4.9, img: IMG.main2, sizes: SIZE_SETS.portion, addons: ADDON_SETS.burger, spice: ['Medium'], tagline: 'Chargrilled steak sliced over truffle mash & fresh herb chimichurri.' },

  // Artisan Burgers (4 new)
  { name: 'Truffle Swiss Mushroom Burger', cat: 'burgers', price: 370, isVeg: true, prepTime: '14 min', rating: 4.8, img: IMG.burger3, sizes: SIZE_SETS.burger, addons: ADDON_SETS.burger, spice: ['Mild', 'Medium'], tagline: 'Roasted portobello patty, melted gruyere & truffle aioli in brioche.' },
  { name: 'Nashville Hot Crispy Chicken Burger', cat: 'burgers', price: 390, isVeg: false, prepTime: '14 min', rating: 4.9, img: IMG.burger1, sizes: SIZE_SETS.burger, addons: ADDON_SETS.burger, spice: ['Medium', 'Spicy', 'Fiery'], tagline: 'Buttermilk fried thigh tossed in cayenne glaze, pickles & slaw.' },
  { name: 'Spiced Lamb & Feta Smash Burger', cat: 'burgers', price: 430, isVeg: false, prepTime: '15 min', rating: 4.8, img: IMG.burger2, sizes: SIZE_SETS.burger, addons: ADDON_SETS.burger, spice: ['Medium', 'Spicy'], tagline: 'Juicy seared lamb patty, whipped feta, harissa & pickled cucumber.' },
  { name: 'Crispy Quinoa Bean Sliders', cat: 'burgers', price: 330, isVeg: true, prepTime: '12 min', rating: 4.7, img: IMG.burger4, sizes: SIZE_SETS.burger, addons: ADDON_SETS.burger, spice: ['Mild', 'Medium'], tagline: 'Twin spiced black-bean sliders with chipotle cheddar & slaw.' },

  // Pasta & Risotto (4 new)
  { name: 'Spicy Vodka Rigatoni Alla Crema', cat: 'pasta', price: 420, isVeg: true, prepTime: '15 min', rating: 4.9, img: IMG.pasta1, sizes: SIZE_SETS.portion, addons: ADDON_SETS.pasta, spice: ['Mild', 'Medium', 'Spicy'], tagline: 'Al dente rigatoni in silky San Marzano chili cream & parmigiano.' },
  { name: 'Genovese Basil Pesto Linguine', cat: 'pasta', price: 390, isVeg: true, prepTime: '14 min', rating: 4.8, img: IMG.pasta3, sizes: SIZE_SETS.portion, addons: ADDON_SETS.pasta, spice: ['Mild'], tagline: 'Fresh sweet basil pesto, toasted pine nuts & blistered tomatoes.' },
  { name: 'Prawn Aglio Olio Spaghetti', cat: 'pasta', price: 490, isVeg: false, prepTime: '15 min', rating: 4.9, img: IMG.pasta4, sizes: SIZE_SETS.portion, addons: ADDON_SETS.pasta, spice: ['Medium', 'Spicy'], tagline: 'Tiger prawns tossed with confit garlic, chili flakes & parsley.' },
  { name: 'Saffron & Asparagus Risotto', cat: 'pasta', price: 440, isVeg: true, prepTime: '18 min', rating: 4.8, img: IMG.pasta2, sizes: SIZE_SETS.portion, addons: ADDON_SETS.pasta, spice: ['Mild'], tagline: 'Creamy Carnaroli rice infused with Kashmiri saffron & mascarpone.' },

  // Sushi & Asian (5 new)
  { name: 'Crispy Avocado Uramaki Roll', cat: 'asian', price: 410, isVeg: true, prepTime: '14 min', rating: 4.8, img: IMG.asian1, sizes: SIZE_SETS.portion, addons: ADDON_SETS.asian, spice: ['Mild', 'Medium'], tagline: '8pc sushi roll with tempura asparagus, avocado & sesame crunch.' },
  { name: 'Tonkotsu Miso Chicken Ramen', cat: 'asian', price: 460, isVeg: false, prepTime: '16 min', rating: 4.9, img: IMG.asian2, sizes: SIZE_SETS.portion, addons: ADDON_SETS.asian, spice: ['Mild', 'Medium', 'Fiery'], tagline: '12-hour slow-simmered broth, grilled chicken chashu & ajitama egg.' },
  { name: 'Wok-Tossed Chilli Garlic Noodles', cat: 'asian', price: 340, isVeg: true, prepTime: '12 min', rating: 4.7, img: IMG.asian3, sizes: SIZE_SETS.portion, addons: ADDON_SETS.asian, spice: ['Medium', 'Spicy'], tagline: 'Smoky wok noodles with bok choy, shiitake & crispy chili oil.' },
  { name: 'Steamed Edamame & Truffle Dumplings', cat: 'asian', price: 370, isVeg: true, prepTime: '13 min', rating: 4.9, img: IMG.asian4, sizes: SIZE_SETS.portion, addons: ADDON_SETS.asian, spice: ['Mild'], tagline: 'Silky crystal dim sums filled with edamame, water chestnut & truffle.' },
  { name: 'Kung Pao Crispy Tofu Bowl', cat: 'asian', price: 360, isVeg: true, prepTime: '13 min', rating: 4.8, img: IMG.asian3, sizes: SIZE_SETS.portion, addons: ADDON_SETS.asian, spice: ['Medium', 'Spicy'], tagline: 'Roasted peanuts, Sichuan peppercorn glaze & jasmine rice.' },

  // Indian Curries & Biryani (5 new)
  { name: 'Old Delhi Butter Chicken', cat: 'indian', price: 460, isVeg: false, prepTime: '18 min', rating: 4.9, img: IMG.indian4, sizes: SIZE_SETS.indian, addons: ADDON_SETS.indian, spice: ['Mild', 'Medium'], tagline: 'Tandoor-pulled chicken tikka simmered in velvety tomato makhani gravy.' },
  { name: 'Slow-Cooked Dal Makhani Bukhara', cat: 'indian', price: 360, isVeg: true, prepTime: '16 min', rating: 4.9, img: IMG.indian2, sizes: SIZE_SETS.indian, addons: ADDON_SETS.indian, spice: ['Mild'], tagline: '24-hour simmered black lentils finished with white butter & cream.' },
  { name: 'Awadhi Subz Dum Biryani', cat: 'indian', price: 390, isVeg: true, prepTime: '18 min', rating: 4.8, img: IMG.indian3, sizes: SIZE_SETS.indian, addons: ADDON_SETS.indian, spice: ['Mild', 'Medium'], tagline: 'Fragrant saffron basmati layered with seasonal vegetables & rose water.' },
  { name: 'Hyderabadi Chicken Dum Biryani', cat: 'indian', price: 470, isVeg: false, prepTime: '20 min', rating: 4.9, img: IMG.indian3, sizes: SIZE_SETS.indian, addons: ADDON_SETS.indian, spice: ['Medium', 'Spicy'], tagline: 'Clay-pot sealed basmati biryani with spiced chicken & caramelized onions.' },
  { name: 'Kadhai Paneer & Bell Peppers', cat: 'indian', price: 380, isVeg: true, prepTime: '15 min', rating: 4.8, img: IMG.indian1, sizes: SIZE_SETS.indian, addons: ADDON_SETS.indian, spice: ['Medium', 'Spicy'], tagline: 'Wok-tossed cottage cheese with freshly pounded coriander & chili.' },

  // Tandoor & Kebabs (4 new)
  { name: 'Malai Paneer Tikka Skewers', cat: 'tandoor', price: 370, isVeg: true, prepTime: '15 min', rating: 4.9, img: IMG.tandoor1, sizes: SIZE_SETS.tandoor, addons: ADDON_SETS.tandoor, spice: ['Mild', 'Medium'], tagline: 'Cashew-cardamom marinated cottage cheese roasted over live charcoal.' },
  { name: 'Murgh Angaara Chicken Tikka', cat: 'tandoor', price: 420, isVeg: false, prepTime: '16 min', rating: 4.9, img: IMG.tandoor2, sizes: SIZE_SETS.tandoor, addons: ADDON_SETS.tandoor, spice: ['Medium', 'Spicy'], tagline: 'Smoked tandoori chicken morsels basted with Kashmiri chili butter.' },
  { name: 'Dahi Ke Sholey Kebab', cat: 'tandoor', price: 320, isVeg: true, prepTime: '13 min', rating: 4.8, img: IMG.tandoor1, sizes: SIZE_SETS.tandoor, addons: ADDON_SETS.tandoor, spice: ['Mild', 'Medium'], tagline: 'Crisp golden bread pockets stuffed with spiced hung curd & herbs.' },
  { name: 'Lucknowi Lamb Seekh Kebab', cat: 'tandoor', price: 480, isVeg: false, prepTime: '16 min', rating: 4.9, img: IMG.tandoor2, sizes: SIZE_SETS.tandoor, addons: ADDON_SETS.tandoor, spice: ['Medium', 'Spicy'], tagline: 'Hand-minced spiced lamb skewers grilled over charcoal with mint dip.' },

  // Beverages (4 new)
  { name: 'Classic Virgin Passionfruit Mojito', cat: 'beverages', price: 210, isVeg: true, prepTime: '6 min', rating: 4.8, img: IMG.bev3, sizes: SIZE_SETS.beverage, addons: ADDON_SETS.beverage, spice: [], tagline: 'Fresh passionfruit pulp, crushed mint, kaffir lime & sparkling soda.' },
  { name: 'Belgian Dark Chocolate Shake', cat: 'beverages', price: 260, isVeg: true, prepTime: '7 min', rating: 4.9, img: IMG.bev4, sizes: SIZE_SETS.beverage, addons: ADDON_SETS.beverage, spice: [], tagline: '70% single-origin dark chocolate blended with Madagascar vanilla gelato.' },
  { name: 'Cold Brew Hazelnut Latte', cat: 'beverages', price: 240, isVeg: true, prepTime: '6 min', rating: 4.8, img: IMG.bev2, sizes: SIZE_SETS.beverage, addons: ADDON_SETS.beverage, spice: [], tagline: '18-hour steeped cold brew over oat milk & roasted hazelnut syrup.' },
  { name: 'Strawberry Basil Sparkling Cooler', cat: 'beverages', price: 220, isVeg: true, prepTime: '6 min', rating: 4.7, img: IMG.bev1, sizes: SIZE_SETS.beverage, addons: ADDON_SETS.beverage, spice: [], tagline: 'Muddled Mahabaleshwar strawberries with sweet basil & tonic.' },

  // Desserts (4 new)
  { name: 'Baked Biscoff Cheesecake', cat: 'desserts', price: 340, isVeg: true, prepTime: '8 min', rating: 4.9, img: IMG.des3, sizes: SIZE_SETS.dessert, addons: ADDON_SETS.dessert, spice: [], tagline: 'Velvety Philadelphia cream cheesecake with caramelized Lotus Biscoff.' },
  { name: 'Molten Dark Chocolate Lava Cake', cat: 'desserts', price: 320, isVeg: true, prepTime: '12 min', rating: 4.9, img: IMG.des1, sizes: SIZE_SETS.dessert, addons: ADDON_SETS.dessert, spice: [], tagline: 'Warm chocolate fondant with a gooey ganache center & vanilla bean.' },
  { name: 'Saffron Rose Rasmalai Tres Leches', cat: 'desserts', price: 350, isVeg: true, prepTime: '8 min', rating: 4.9, img: IMG.des2, sizes: SIZE_SETS.dessert, addons: ADDON_SETS.dessert, spice: [], tagline: 'Cardamom-saffron soaked sponge topped with whipped malai & pistachios.' },
  { name: 'Salted Caramel Pecan Brownie', cat: 'desserts', price: 290, isVeg: true, prepTime: '9 min', rating: 4.8, img: IMG.des4, sizes: SIZE_SETS.dessert, addons: ADDON_SETS.dessert, spice: [], tagline: 'Fudgy dark cocoa brownie drizzled with sea-salt caramel.' },
];

const slugify = (text = '') =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'dish';

async function run() {
  if (!env.mongoUri) throw new Error('MONGO_URI missing.');
  if (!isCloudinaryConfigured()) throw new Error('Cloudinary is not configured.');

  await mongoose.connect(env.mongoUri);

  // Ensure categories exist
  const catMap = {};
  for (const c of EXTRA_CATEGORIES) {
    let existing = await Category.findOne({ slug: c.slug });
    if (!existing) {
      existing = await Category.create(c);
    }
    catMap[c.slug] = existing._id;
  }
  const allCats = await Category.find({});
  allCats.forEach((c) => {
    catMap[c.slug] = c._id;
  });

  // Enrich any existing product that lacks sizes or addons (so EVERY dish has Swiggy/Zomato add-ons!)
  const existingProducts = await Product.find({}).populate('categoryId', 'slug');
  for (const p of existingProducts) {
    const slug = p.categoryId?.slug || 'mains';
    const fallbackAddons = ADDON_SETS[slug] || ADDON_SETS.starter;
    const fallbackSizes = SIZE_SETS[slug] || SIZE_SETS.portion;
    let changed = false;
    if (!p.addons || p.addons.length === 0) {
      p.addons = fallbackAddons;
      changed = true;
    }
    if (!p.sizes || p.sizes.length === 0) {
      p.sizes = fallbackSizes;
      changed = true;
    }
    if (changed) {
      await p.save();
    }
  }

  // Insert new dishes and upload their photos to Cloudinary
  let added = 0;
  let skipped = 0;

  for (const item of NEW_DISHES) {
    const exists = await Product.findOne({ name: item.name });
    if (exists) {
      skipped += 1;
      continue;
    }

    const categoryId = catMap[item.cat] || catMap['mains'];
    const publicId = `${slugify(item.name)}-${Date.now().toString(36).slice(-4)}`;

    const uploaded = await cloudinary.uploader.upload(item.img, {
      folder: 'dineza/menu',
      public_id: publicId,
      overwrite: true,
      resource_type: 'image',
      transformation: [{ width: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
    });

    await Product.create({
      name: item.name,
      categoryId,
      price: item.price,
      prepTime: item.prepTime,
      rating: item.rating,
      isVeg: item.isVeg,
      isFeatured: item.rating >= 4.9 && added < 6,
      isAvailable: true,
      spiceOptions: item.spice,
      tagline: item.tagline,
      description: item.tagline,
      sizes: item.sizes,
      addons: item.addons,
      image: uploaded.secure_url,
      imagePublicId: uploaded.public_id,
      icon: item.isVeg ? '🥗' : '🍖',
    });
    added += 1;
    console.log(`[Seed50] Added "${item.name}" (${uploaded.public_id})`);
  }

  const finalCount = await Product.countDocuments();
  console.log(JSON.stringify({ added, skipped, totalProducts: finalCount }));
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('[Seed50 Error]', err.message);
  process.exit(1);
});
