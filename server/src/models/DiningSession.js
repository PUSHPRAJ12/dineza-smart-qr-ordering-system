import mongoose from 'mongoose';

const diningSessionSchema = new mongoose.Schema(
  {
    sessionCode: { type: String, required: true, unique: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    tableNumber: { type: String, required: true, trim: true },
    assignedWaiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, trim: true, default: 'Guest' },
    phone: { type: String, trim: true, default: '' },
    orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
    invoiceNumber: { type: String, unique: true, sparse: true },
    invoiceGeneratedAt: { type: Date, default: null },
    billing: {
      subtotal: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      serviceCharge: { type: Number, default: 0 },
      grandTotal: { type: Number, default: 0 },
    },
    paymentMethod: { type: String, enum: ['cash', 'upi', null], default: null },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    upiApp: { type: String, default: null },
    upiReference: { type: String, default: null },
    transactionId: { type: String, default: null },
    collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    paidAt: { type: Date, default: null },
    status: {
      type: String,
      enum: [
        'active',
        'bill_requested',
        'bill_generated',
        'payment_pending',
        'paid',
        'closed',
      ],
      default: 'active',
    },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

diningSessionSchema.index({ tableId: 1, status: 1 });
diningSessionSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('DiningSession', diningSessionSchema);
