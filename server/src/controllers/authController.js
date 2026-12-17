import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import env from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

export const login = asyncHandler(async (req, res) => {
  ensureDb();
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'This staff account is currently deactivated.');
  }

  const token = signToken(user);
  res.json(new ApiResponse(200, { token, user: user.toSafeObject() }, 'Login successful'));
});

export const getMe = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, { user: req.user.toSafeObject() }));
});

export const listStaff = asyncHandler(async (req, res) => {
  ensureDb();
  const filter = req.query.role ? { role: req.query.role } : {};
  const staff = await User.find(filter).sort({ createdAt: -1 });
  res.json(new ApiResponse(200, staff.map((u) => u.toSafeObject())));
});

export const createStaff = asyncHandler(async (req, res) => {
  ensureDb();
  const { name, email, password, role } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    throw new ApiError(400, 'Name, email, and password (min 6 chars) are required.');
  }

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'A staff account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: ['admin', 'kitchen', 'waiter'].includes(role) ? role : 'waiter',
  });

  res.status(201).json(new ApiResponse(201, user.toSafeObject(), 'Staff account created'));
});

export const updateStaff = asyncHandler(async (req, res) => {
  ensureDb();
  const { name, role, isActive } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'Staff member not found.');

  if (name !== undefined) user.name = name.trim();
  if (role && ['admin', 'kitchen', 'waiter'].includes(role)) user.role = role;
  if (isActive !== undefined) user.isActive = Boolean(isActive);

  await user.save();
  res.json(new ApiResponse(200, user.toSafeObject(), 'Staff member updated'));
});
