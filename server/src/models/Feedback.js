import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'DiningSession', default: null },
    orderCode: { type: String, default: '' },
    tableNumber: { type: String, default: '' },
    customerName: { type: String, trim: true, default: 'Guest' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    foodRating: { type: Number, min: 1, max: 5, default: 5 },
    serviceRating: { type: Number, min: 1, max: 5, default: 5 },
    comment: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

feedbackSchema.index({ createdAt: -1 });

export default mongoose.model('Feedback', feedbackSchema);
