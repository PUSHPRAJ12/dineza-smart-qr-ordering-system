import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    tableNumber: { type: String, required: true, trim: true, unique: true },
    seats: { type: Number, default: 4, min: 1 },
    area: { type: String, default: 'Main Hall' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    qrToken: { type: String, required: true },
    assignedWaiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Table', tableSchema);
