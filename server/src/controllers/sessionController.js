import crypto from 'crypto';
import mongoose from 'mongoose';
import DiningSession from '../models/DiningSession.js';
import Order from '../models/Order.js';
import Table from '../models/Table.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const RESTAURANT_INFO = {
  name: 'DINEZA Bistro & Wood-Fired Kitchen',
  address: '42 Culinary Promenade, Indiranagar, Bengaluru 560038',
  phone: '+91 80 4123 8900',
  gstin: '29AABCT1234F1Z5',
};

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

export const recalculateSessionBilling = async (session) => {
  const orders = await Order.find({ _id: { $in: session.orders } }).sort({ createdAt: 1 });
  let subtotal = 0;
  let discount = 0;
  let tax = 0;
  let grandTotal = 0;

  for (const order of orders) {
    subtotal += Number(order.totals?.subtotal || 0);
    discount += Number(order.totals?.discount || 0);
    tax += Number(order.totals?.tax || 0);
    grandTotal += Number(order.totals?.total || 0);
  }

  session.billing = {
    subtotal,
    discount,
    tax,
    serviceCharge: 0,
    grandTotal,
  };
  await session.save();
  return { session, orders };
};

const findSessionByIdOrCode = async (id) => {
  const session = await DiningSession.findOne({
    $or: [
      ...(mongoose.Types.ObjectId.isValid(id) ? [{ _id: id }] : []),
      { sessionCode: id },
    ],
  })
    .populate('assignedWaiterId', 'name email role')
    .populate('collectedBy', 'name email role');

  if (!session) throw new ApiError(404, 'Dining session not found.');
  return session;
};

const buildBillPayload = (session, orders) => {
  const consolidatedItems = [];
  for (const order of orders) {
    for (const item of order.items || []) {
      consolidatedItems.push({
        orderCode: order.orderCode,
        orderStatus: order.status,
        dishId: item.dishId,
        name: item.name,
        icon: item.icon,
        isVeg: item.isVeg,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedAddons: item.selectedAddons || [],
        spiceLevel: item.spiceLevel,
        notes: item.notes,
        lineTotal: item.unitPrice * item.quantity,
      });
    }
  }

  return {
    restaurant: RESTAURANT_INFO,
    session: {
      _id: session._id,
      sessionCode: session.sessionCode,
      tableNumber: session.tableNumber,
      customerName: session.customerName,
      phone: session.phone,
      status: session.status,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      invoiceNumber: session.invoiceNumber || null,
      invoiceGeneratedAt: session.invoiceGeneratedAt || null,
      paymentMethod: session.paymentMethod,
      paymentStatus: session.paymentStatus,
      upiApp: session.upiApp,
      upiReference: session.upiReference,
      transactionId: session.transactionId,
      paidAt: session.paidAt,
      assignedWaiter: session.assignedWaiterId || null,
      collectedBy: session.collectedBy || null,
    },
    orders: orders.map((o) => ({
      _id: o._id,
      orderCode: o.orderCode,
      status: o.status,
      createdAt: o.createdAt,
      totals: o.totals,
      itemCount: (o.items || []).reduce((s, i) => s + i.quantity, 0),
    })),
    items: consolidatedItems,
    billing: session.billing,
  };
};

export const startSession = asyncHandler(async (req, res) => {
  ensureDb();
  const { tableNumber, qrToken, customerName, phone } = req.body;

  if (!tableNumber?.trim() || !qrToken?.trim()) {
    throw new ApiError(400, 'Table number and QR token are required.');
  }

  const table = await Table.findOne({ tableNumber: tableNumber.trim().toUpperCase() });
  if (!table || table.qrToken !== qrToken.trim() || table.status !== 'active') {
    throw new ApiError(403, 'Invalid or inactive table QR code.');
  }

  let session = await DiningSession.findOne({
    tableId: table._id,
    status: { $ne: 'closed' },
  }).populate('assignedWaiterId', 'name email role');

  if (session) {
    if (customerName?.trim() && session.customerName === 'Guest') {
      session.customerName = customerName.trim();
      if (phone?.trim()) session.phone = phone.trim();
      await session.save();
    }
    return res.json(new ApiResponse(200, session, 'Active dining session resumed'));
  }

  session = await DiningSession.create({
    sessionCode: `SES-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    tableId: table._id,
    tableNumber: table.tableNumber,
    assignedWaiterId: table.assignedWaiterId || null,
    customerName: (customerName || 'Guest').trim(),
    phone: (phone || '').trim(),
    status: 'active',
  });

  const populated = await session.populate('assignedWaiterId', 'name email role');
  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('session:started', populated);
    if (table.assignedWaiterId) {
      io.to(`user:${table.assignedWaiterId}`).emit('session:started', populated);
    }
  }

  res.status(201).json(new ApiResponse(201, populated, 'Dining session started'));
});

export const listSessions = asyncHandler(async (req, res) => {
  ensureDb();
  const filter = {};
  if (req.user.role === 'waiter') {
    filter.$or = [{ assignedWaiterId: req.user._id }, { assignedWaiterId: null }];
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const sessions = await DiningSession.find(filter)
    .populate('assignedWaiterId', 'name email role')
    .populate('collectedBy', 'name email role')
    .populate('orders')
    .sort({ createdAt: -1 });

  res.json(new ApiResponse(200, sessions));
});

export const getActiveSessionByTable = asyncHandler(async (req, res) => {
  ensureDb();
  const tableNumber = (req.query.table || '').trim().toUpperCase();
  const qrToken = (req.query.token || '').trim();

  if (!tableNumber || !qrToken) {
    throw new ApiError(400, 'Table number and QR token are required.');
  }

  const table = await Table.findOne({ tableNumber });
  if (!table || table.qrToken !== qrToken || table.status !== 'active') {
    throw new ApiError(403, 'Invalid or inactive table QR code.');
  }

  const session = await DiningSession.findOne({
    tableId: table._id,
    status: { $ne: 'closed' },
  })
    .populate('assignedWaiterId', 'name email role')
    .populate('collectedBy', 'name email role');

  if (!session) {
    return res.json(new ApiResponse(200, null, 'No active session for this table'));
  }

  const { orders } = await recalculateSessionBilling(session);
  res.json(new ApiResponse(200, buildBillPayload(session, orders)));
});

export const getSessionById = asyncHandler(async (req, res) => {
  ensureDb();
  const session = await findSessionByIdOrCode(req.params.id);
  const { orders } = await recalculateSessionBilling(session);
  res.json(new ApiResponse(200, buildBillPayload(session, orders)));
});

export const getSessionBill = asyncHandler(async (req, res) => {
  ensureDb();
  const session = await findSessionByIdOrCode(req.params.id);
  const { orders } = await recalculateSessionBilling(session);
  res.json(new ApiResponse(200, buildBillPayload(session, orders)));
});

export const requestFinalBill = asyncHandler(async (req, res) => {
  ensureDb();
  const session = await findSessionByIdOrCode(req.params.id);

  if (session.orders.length === 0) {
    throw new ApiError(400, 'Cannot request a bill before placing an order.');
  }
  if (session.status === 'bill_requested') {
    throw new ApiError(409, 'Final bill has already been requested for this table.');
  }
  if (['bill_generated', 'payment_pending', 'paid', 'closed'].includes(session.status)) {
    throw new ApiError(400, `Bill is already ${session.status.replace('_', ' ')}.`);
  }

  session.status = 'bill_requested';
  await session.save();

  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('bill:requested', session);
    if (session.assignedWaiterId) {
      io.to(`user:${session.assignedWaiterId._id || session.assignedWaiterId}`).emit(
        'bill:requested',
        session
      );
    } else {
      io.to('role:waiter').emit('bill:requested', session);
    }
    io.to(`table:${session.tableNumber}`).emit('bill:requested', session);
  }

  res.json(new ApiResponse(200, session, 'Final bill requested. Waiter notified.'));
});

export const generateFinalBill = asyncHandler(async (req, res) => {
  ensureDb();
  const session = await findSessionByIdOrCode(req.params.id);

  if (session.orders.length === 0) {
    throw new ApiError(400, 'Cannot generate bill for a session with no orders.');
  }
  if (session.status === 'closed') {
    throw new ApiError(400, 'Closed sessions cannot be regenerated.');
  }

  const { orders } = await recalculateSessionBilling(session);

  if (!session.invoiceNumber) {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
    session.invoiceNumber = `INV-${datePart}-${randPart}`;
    session.invoiceGeneratedAt = new Date();
  }

  if (session.paymentStatus !== 'paid') {
    session.status = 'bill_generated';
  }
  await session.save();

  const payload = buildBillPayload(session, orders);
  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('bill:generated', payload);
    if (session.assignedWaiterId) {
      io.to(`user:${session.assignedWaiterId._id || session.assignedWaiterId}`).emit(
        'bill:generated',
        payload
      );
    }
    io.to(`table:${session.tableNumber}`).emit('bill:generated', payload);
  }

  res.json(new ApiResponse(200, payload, 'Consolidated bill generated'));
});

export const processSessionPayment = asyncHandler(async (req, res) => {
  ensureDb();
  const { method, action = 'initiate', upiApp = 'gpay', upiReference, simulateFail = false } =
    req.body;

  const session = await findSessionByIdOrCode(req.params.id);
  const { orders } = await recalculateSessionBilling(session);

  if (session.paymentStatus === 'paid') {
    throw new ApiError(409, 'This dining bill has already been paid.');
  }
  if (session.orders.length === 0 || session.billing.grandTotal <= 0) {
    throw new ApiError(400, 'No payable amount found for this session.');
  }

  if (!session.invoiceNumber) {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
    session.invoiceNumber = `INV-${datePart}-${randPart}`;
    session.invoiceGeneratedAt = new Date();
  }

  const io = req.app.get('io');

  if (method === 'cash') {
    if (action === 'confirm_cash') {
      if (!req.user || !['admin', 'waiter'].includes(req.user.role)) {
        throw new ApiError(403, 'Only authorized staff can confirm cash collection.');
      }
      session.paymentMethod = 'cash';
      session.paymentStatus = 'paid';
      session.status = 'paid';
      session.collectedBy = req.user._id;
      session.paidAt = new Date();
      await session.save();

      const payload = buildBillPayload(session, orders);
      if (io) {
        io.to('role:admin').emit('payment:completed', payload);
        io.to(`table:${session.tableNumber}`).emit('payment:completed', payload);
      }
      return res.json(new ApiResponse(200, payload, 'Cash payment confirmed'));
    }

    session.paymentMethod = 'cash';
    session.paymentStatus = 'pending';
    session.status = 'payment_pending';
    await session.save();

    const payload = buildBillPayload(session, orders);
    if (io) {
      io.to('role:admin').emit('payment:initiated', payload);
      if (session.assignedWaiterId) {
        io.to(`user:${session.assignedWaiterId._id || session.assignedWaiterId}`).emit(
          'payment:initiated',
          payload
        );
      } else {
        io.to('role:waiter').emit('payment:initiated', payload);
      }
    }
    return res.json(
      new ApiResponse(200, payload, 'Cash payment selected. Please pay your waiter or counter.')
    );
  }

  if (method === 'upi') {
    if (action === 'verify') {
      if (!upiReference || upiReference !== session.upiReference) {
        throw new ApiError(400, 'Invalid or mismatched UPI payment reference.');
      }
      if (simulateFail) {
        session.paymentMethod = 'upi';
        session.paymentStatus = 'failed';
        session.status = 'payment_pending';
        await session.save();
        const failPayload = buildBillPayload(session, orders);
        if (io) io.to(`table:${session.tableNumber}`).emit('payment:failed', failPayload);
        throw new ApiError(402, 'UPI payment verification failed. Please retry.');
      }

      session.paymentMethod = 'upi';
      session.paymentStatus = 'paid';
      session.status = 'paid';
      session.transactionId = `UPI-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      session.paidAt = new Date();
      await session.save();

      const payload = buildBillPayload(session, orders);
      if (io) {
        io.to('role:admin').emit('payment:completed', payload);
        if (session.assignedWaiterId) {
          io.to(`user:${session.assignedWaiterId._id || session.assignedWaiterId}`).emit(
            'payment:completed',
            payload
          );
        }
        io.to(`table:${session.tableNumber}`).emit('payment:completed', payload);
      }
      return res.json(new ApiResponse(200, payload, 'UPI payment verified successfully'));
    }

    // Initiate UPI payment
    session.paymentMethod = 'upi';
    session.upiApp = upiApp;
    session.upiReference = `TT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    session.paymentStatus = 'pending';
    session.status = 'payment_pending';
    await session.save();

    const payload = buildBillPayload(session, orders);
    if (io) {
      io.to('role:admin').emit('payment:initiated', payload);
      io.to(`table:${session.tableNumber}`).emit('payment:initiated', payload);
    }
    return res.json(new ApiResponse(200, payload, 'UPI payment initiated'));
  }

  throw new ApiError(400, 'Payment method must be "cash" or "upi".');
});

export const closeSession = asyncHandler(async (req, res) => {
  ensureDb();
  const session = await findSessionByIdOrCode(req.params.id);

  if (session.paymentStatus !== 'paid') {
    throw new ApiError(400, 'Cannot close dining session before payment is completed.');
  }
  if (session.status === 'closed') {
    throw new ApiError(409, 'Dining session is already closed.');
  }

  session.status = 'closed';
  session.endedAt = new Date();
  await session.save();

  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('session:closed', session);
    io.to(`table:${session.tableNumber}`).emit('session:closed', session);
  }

  res.json(new ApiResponse(200, session, 'Dining session closed'));
});
