import mongoose from 'mongoose';

const waiterCallSchema = new mongoose.Schema(
  {
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    tableNumber: { type: String, required: true, trim: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
    assignedWaiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    requestType: {
      type: String,
      enum: ['General Help', 'Need Water', 'Request Bill', 'Need Assistance', 'Other'],
      default: 'General Help',
    },
    message: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'completed', 'cancelled'],
      default: 'pending',
    },
    acceptedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

waiterCallSchema.index({ tableId: 1, status: 1 });
waiterCallSchema.index({ assignedWaiterId: 1, status: 1, createdAt: -1 });

export default mongoose.model('WaiterCall', waiterCallSchema);
