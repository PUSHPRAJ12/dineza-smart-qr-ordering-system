import mongoose from 'mongoose';
import Table from '../models/Table.js';
import User from '../models/User.js';
import WaiterCall from '../models/WaiterCall.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

export const createWaiterCall = asyncHandler(async (req, res) => {
  ensureDb();
  const { tableNumber, qrToken, requestType, message } = req.body;

  if (!tableNumber?.trim() || !qrToken?.trim()) {
    throw new ApiError(400, 'Valid table number and QR token are required.');
  }

  const table = await Table.findOne({ tableNumber: tableNumber.trim().toUpperCase() });
  if (!table || table.qrToken !== qrToken.trim() || table.status !== 'active') {
    throw new ApiError(403, 'Invalid or inactive table QR session.');
  }

  // Prevent duplicate pending calls from the same table
  const existingPending = await WaiterCall.findOne({ tableId: table._id, status: 'pending' });
  if (existingPending) {
    throw new ApiError(
      409,
      `A waiter call for Table ${table.tableNumber} is already pending.`
    );
  }

  const call = await WaiterCall.create({
    tableId: table._id,
    tableNumber: table.tableNumber,
    assignedWaiterId: table.assignedWaiterId || null,
    requestType: requestType || 'General Help',
    message: (message || '').trim(),
    status: 'pending',
  });

  const populated = await call.populate('assignedWaiterId', 'name email role');
  const io = req.app.get('io');

  if (io) {
    io.to('role:admin').emit('waiter-call:created', populated);
    if (table.assignedWaiterId) {
      io.to(`user:${table.assignedWaiterId}`).emit('waiter-call:assigned', populated);
    } else {
      io.to('role:waiter').emit('waiter-call:created', populated);
    }
    io.to(`table:${table.tableNumber}`).emit('waiter-call:created', populated);
  }

  res.status(201).json(new ApiResponse(201, populated, 'Waiter has been notified'));
});

export const listWaiterCalls = asyncHandler(async (req, res) => {
  ensureDb();
  const filter = {};
  if (req.user.role === 'waiter') {
    filter.$or = [{ assignedWaiterId: req.user._id }, { assignedWaiterId: null }];
  }
  const calls = await WaiterCall.find(filter)
    .populate('assignedWaiterId', 'name email role')
    .sort({ createdAt: -1 });
  res.json(new ApiResponse(200, calls));
});

export const acceptWaiterCall = asyncHandler(async (req, res) => {
  ensureDb();
  const call = await WaiterCall.findById(req.params.id);
  if (!call) throw new ApiError(404, 'Waiter call not found.');
  if (call.status !== 'pending') {
    throw new ApiError(400, `Cannot accept a request that is already ${call.status}.`);
  }

  if (
    req.user.role === 'waiter' &&
    call.assignedWaiterId &&
    String(call.assignedWaiterId) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'This request is assigned to another waiter.');
  }

  call.status = 'accepted';
  call.assignedWaiterId = call.assignedWaiterId || req.user._id;
  call.acceptedAt = new Date();
  await call.save();

  const populated = await call.populate('assignedWaiterId', 'name email role');
  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('waiter-call:accepted', populated);
    io.to(`user:${call.assignedWaiterId}`).emit('waiter-call:accepted', populated);
    io.to(`table:${call.tableNumber}`).emit('waiter-call:accepted', populated);
  }

  res.json(new ApiResponse(200, populated, 'Waiter call accepted'));
});

export const completeWaiterCall = asyncHandler(async (req, res) => {
  ensureDb();
  const call = await WaiterCall.findById(req.params.id);
  if (!call) throw new ApiError(404, 'Waiter call not found.');
  if (call.status === 'completed' || call.status === 'cancelled') {
    throw new ApiError(400, `Request is already ${call.status}.`);
  }

  call.status = 'completed';
  call.completedAt = new Date();
  await call.save();

  const populated = await call.populate('assignedWaiterId', 'name email role');
  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('waiter-call:completed', populated);
    if (call.assignedWaiterId) {
      io.to(`user:${call.assignedWaiterId}`).emit('waiter-call:completed', populated);
    }
    io.to(`table:${call.tableNumber}`).emit('waiter-call:completed', populated);
  }

  res.json(new ApiResponse(200, populated, 'Waiter call completed'));
});

export const cancelWaiterCall = asyncHandler(async (req, res) => {
  ensureDb();
  const call = await WaiterCall.findById(req.params.id);
  if (!call) throw new ApiError(404, 'Waiter call not found.');
  if (call.status === 'completed') {
    throw new ApiError(400, 'Completed calls cannot be cancelled.');
  }

  call.status = 'cancelled';
  await call.save();

  const populated = await call.populate('assignedWaiterId', 'name email role');
  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('waiter-call:cancelled', populated);
    if (call.assignedWaiterId) {
      io.to(`user:${call.assignedWaiterId}`).emit('waiter-call:cancelled', populated);
    }
    io.to(`table:${call.tableNumber}`).emit('waiter-call:cancelled', populated);
  }

  res.json(new ApiResponse(200, populated, 'Waiter call cancelled'));
});

export const reassignWaiterCall = asyncHandler(async (req, res) => {
  ensureDb();
  const { waiterId } = req.body;
  const waiter = await User.findOne({ _id: waiterId, role: 'waiter', isActive: true });
  if (!waiter) throw new ApiError(400, 'Target waiter must be an active waiter account.');

  const call = await WaiterCall.findByIdAndUpdate(
    req.params.id,
    { assignedWaiterId: waiter._id },
    { new: true }
  ).populate('assignedWaiterId', 'name email role');

  if (!call) throw new ApiError(404, 'Waiter call not found.');

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${waiter._id}`).emit('waiter-call:assigned', call);
    io.to('role:admin').emit('waiter-call:assigned', call);
  }

  res.json(new ApiResponse(200, call, 'Waiter call reassigned'));
});
