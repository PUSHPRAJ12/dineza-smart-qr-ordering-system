import mongoose from 'mongoose';
import Feedback from '../models/Feedback.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

export const createFeedback = asyncHandler(async (req, res) => {
  ensureDb();
  const { sessionId, orderCode, tableNumber, customerName, rating, foodRating, serviceRating, comment } =
    req.body;

  const numRating = Number(rating);
  if (!numRating || numRating < 1 || numRating > 5) {
    throw new ApiError(400, 'Overall rating between 1 and 5 is required.');
  }

  const feedback = await Feedback.create({
    sessionId: mongoose.Types.ObjectId.isValid(sessionId) ? sessionId : null,
    orderCode: orderCode || '',
    tableNumber: tableNumber || '',
    customerName: (customerName || 'Guest').trim(),
    rating: numRating,
    foodRating: Number(foodRating) || numRating,
    serviceRating: Number(serviceRating) || numRating,
    comment: (comment || '').trim(),
  });

  res.status(201).json(new ApiResponse(201, feedback, 'Thank you for your feedback!'));
});

export const listFeedback = asyncHandler(async (_req, res) => {
  ensureDb();
  const items = await Feedback.find({}).sort({ createdAt: -1 });
  const avgRating = items.length
    ? Number((items.reduce((s, f) => s + f.rating, 0) / items.length).toFixed(1))
    : 0;
  res.json(new ApiResponse(200, { items, avgRating, count: items.length }));
});
