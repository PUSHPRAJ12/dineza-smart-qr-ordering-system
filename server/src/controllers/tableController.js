import crypto from 'crypto';
import mongoose from 'mongoose';
import Table from '../models/Table.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

export const verifyTableQr = asyncHandler(async (req, res) => {
  ensureDb();
  const tableParam = (req.query.table || req.query.tableNumber || '').trim().toUpperCase();
  const tokenParam = (req.query.token || '').trim();

  if (!tableParam || !tokenParam) {
    throw new ApiError(400, 'Table number and QR token are required.');
  }

  const table = await Table.findOne({ tableNumber: tableParam }).populate(
    'assignedWaiterId',
    'name email role'
  );

  if (!table || table.qrToken !== tokenParam) {
    throw new ApiError(404, 'Invalid or expired table QR code.');
  }

  if (table.status !== 'active') {
    throw new ApiError(403, `Table ${table.tableNumber} is currently inactive.`);
  }

  res.json(
    new ApiResponse(
      200,
      {
        _id: table._id,
        tableNumber: table.tableNumber,
        seats: table.seats,
        area: table.area,
        qrToken: table.qrToken,
        assignedWaiter: table.assignedWaiterId || null,
      },
      'Table QR verified'
    )
  );
});

export const listTables = asyncHandler(async (req, res) => {
  ensureDb();
  const filter = {};
  if (req.user?.role === 'waiter') {
    filter.assignedWaiterId = req.user._id;
  }
  const tables = await Table.find(filter)
    .populate('assignedWaiterId', 'name email role')
    .sort({ tableNumber: 1 });
  res.json(new ApiResponse(200, tables));
});

export const createTable = asyncHandler(async (req, res) => {
  ensureDb();
  const { tableNumber, seats, area, status, assignedWaiterId } = req.body;
  if (!tableNumber?.trim()) throw new ApiError(400, 'tableNumber is required.');

  const normalized = tableNumber.trim().toUpperCase();
  const exists = await Table.findOne({ tableNumber: normalized });
  if (exists) throw new ApiError(409, 'A table with this number already exists.');

  if (assignedWaiterId) {
    const waiter = await User.findOne({ _id: assignedWaiterId, role: 'waiter', isActive: true });
    if (!waiter) throw new ApiError(400, 'Assigned waiter must be an active waiter user.');
  }

  const table = await Table.create({
    tableNumber: normalized,
    seats: Number(seats) || 4,
    area: area || 'Main Hall',
    status: status || 'active',
    qrToken: crypto.randomBytes(12).toString('hex'),
    assignedWaiterId: assignedWaiterId || null,
  });

  const populated = await table.populate('assignedWaiterId', 'name email role');
  res.status(201).json(new ApiResponse(201, populated, 'Table created'));
});

export const updateTable = asyncHandler(async (req, res) => {
  ensureDb();
  const updateData = { ...req.body };
  if (updateData.assignedWaiterId === '') {
    updateData.assignedWaiterId = null;
  }
  if (updateData.assignedWaiterId) {
    const waiter = await User.findOne({
      _id: updateData.assignedWaiterId,
      role: 'waiter',
      isActive: true,
    });
    if (!waiter) throw new ApiError(400, 'Assigned waiter must be an active waiter user.');
  }

  const updated = await Table.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('assignedWaiterId', 'name email role');
  if (!updated) throw new ApiError(404, 'Table not found.');
  res.json(new ApiResponse(200, updated, 'Table updated'));
});

export const deleteTable = asyncHandler(async (req, res) => {
  ensureDb();
  const deleted = await Table.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Table not found.');
  res.json(new ApiResponse(200, deleted, 'Table deleted'));
});
