import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    dishId: { type: String, required: true },
    name: { type: String, required: true },
    icon: { type: String, default: '🍽️' },
    isVeg: { type: Boolean, default: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    selectedSize: {
      id: String,
      label: String,
      priceDelta: Number,
    },
    selectedAddons: [
      {
        id: String,
        label: String,
        price: Number,
      },
    ],
    spiceLevel: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'DiningSession', default: null },
    tableNumber: { type: String, required: true },
    customerName: { type: String, trim: true, default: 'Guest' },
    phone: { type: String, default: '' },
    diningMode: { type: String, enum: ['dine-in', 'takeaway'], default: 'dine-in' },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'counter', 'cash', 'pay_at_end'],
      default: 'pay_at_end',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: ['placed', 'preparing', 'ready', 'served'],
      default: 'placed',
    },
    estimatedMinutes: { type: Number, default: 15 },
    items: { type: [orderItemSchema], required: true },
    totals: {
      subtotal: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      total: { type: Number, required: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
