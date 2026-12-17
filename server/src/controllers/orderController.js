import crypto from 'crypto';
import mongoose from 'mongoose';
import DiningSession from '../models/DiningSession.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Table from '../models/Table.js';
import { recalculateSessionBilling } from './sessionController.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const STATUS_SEQUENCE = ['placed', 'preparing', 'ready', 'served'];
const COUPONS = {
  TABLE10: 0.1,
  WELCOME15: 0.15,
};

const ensureDb = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'MongoDB is not connected yet.');
  }
};

export const listOrders = asyncHandler(async (_req, res) => {
  ensureDb();
  const orders = await Order.find({}).sort({ createdAt: -1 });
  res.json(new ApiResponse(200, orders));
});

export const createOrder = asyncHandler(async (req, res) => {
  ensureDb();
  const {
    tableNumber,
    qrToken,
    customerName,
    phone,
    diningMode = 'dine-in',
    paymentMethod = 'upi',
    payNow = false,
    couponCode = '',
    items,
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item.');
  }

  let verifiedTableNumber = 'TAKEAWAY';
  let activeSession = null;

  if (diningMode === 'dine-in') {
    if (!tableNumber?.trim() || !qrToken?.trim()) {
      throw new ApiError(400, 'Valid table number and QR token are required for dine-in.');
    }
    const table = await Table.findOne({ tableNumber: tableNumber.trim().toUpperCase() });
    if (!table || table.qrToken !== qrToken.trim() || table.status !== 'active') {
      throw new ApiError(403, 'Invalid or inactive table QR session.');
    }
    verifiedTableNumber = table.tableNumber;

    activeSession = await DiningSession.findOne({
      tableId: table._id,
      status: { $ne: 'closed' },
    });

    if (activeSession && (payNow || ['paid', 'payment_pending'].includes(activeSession.status))) {
      // If paying upfront for a new order while an earlier session was already settled, start a fresh session
      if (activeSession.paymentStatus === 'paid') {
        activeSession.status = 'closed';
        activeSession.endedAt = new Date();
        await activeSession.save();
        activeSession = null;
      }
    }

    if (!activeSession) {
      activeSession = await DiningSession.create({
        sessionCode: `SES-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        tableId: table._id,
        tableNumber: table.tableNumber,
        assignedWaiterId: table.assignedWaiterId || null,
        customerName: (customerName || 'Guest').trim(),
        phone: (phone || '').trim(),
        status: 'active',
      });
    }
  }

  // Server-side price calculation from MongoDB Product records
  const verifiedItems = [];
  let subtotal = 0;

  for (const reqItem of items) {
    const qty = Number(reqItem.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new ApiError(400, 'Invalid item quantity.');
    }

    const product = mongoose.Types.ObjectId.isValid(reqItem.dishId)
      ? await Product.findById(reqItem.dishId)
      : await Product.findOne({ name: reqItem.name });

    if (!product || product.isAvailable === false) {
      throw new ApiError(400, `Item "${reqItem.name || reqItem.dishId}" is unavailable.`);
    }

    const sizeObj = reqItem.selectedSize?.id
      ? product.sizes?.find((s) => s.id === reqItem.selectedSize.id) || null
      : null;

    const addonIds = Array.isArray(reqItem.selectedAddons)
      ? reqItem.selectedAddons.map((a) => a.id)
      : [];
    const verifiedAddons = (product.addons || []).filter((a) => addonIds.includes(a.id));

    const unitPrice =
      Number(product.price) +
      Number(sizeObj?.priceDelta || 0) +
      verifiedAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);

    subtotal += unitPrice * qty;

    verifiedItems.push({
      dishId: String(product._id),
      name: product.name,
      icon: product.icon || '🍽️',
      isVeg: product.isVeg,
      unitPrice,
      quantity: qty,
      selectedSize: sizeObj
        ? { id: sizeObj.id, label: sizeObj.label, priceDelta: sizeObj.priceDelta }
        : reqItem.selectedSize || null,
      selectedAddons: verifiedAddons.map((a) => ({ id: a.id, label: a.label, price: a.price })),
      spiceLevel: reqItem.spiceLevel || '',
      notes: (reqItem.notes || '').trim(),
    });
  }

  const normalizedCoupon = (couponCode || '').trim().toUpperCase();
  const discountRate = COUPONS[normalizedCoupon] || 0;
  const discount = Math.round(subtotal * discountRate);
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.05);
  const total = taxable + tax;

  const order = await Order.create({
    orderCode: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    sessionId: activeSession?._id || null,
    tableNumber: verifiedTableNumber,
    customerName: (customerName || 'Guest').trim(),
    phone: (phone || '').trim(),
    diningMode,
    paymentMethod: payNow ? paymentMethod : diningMode === 'dine-in' ? 'pay_at_end' : paymentMethod || 'upi',
    paymentStatus: payNow && (paymentMethod === 'upi' || paymentMethod === 'card') ? 'paid' : 'pending',
    status: 'placed',
    estimatedMinutes: 15,
    items: verifiedItems,
    totals: { subtotal, discount, tax, total },
  });

  if (activeSession) {
    activeSession.orders.push(order._id);
    if (customerName?.trim() && activeSession.customerName === 'Guest') {
      activeSession.customerName = customerName.trim();
    }
    await recalculateSessionBilling(activeSession);

    if (payNow) {
      if (!activeSession.invoiceNumber) {
        const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
        activeSession.invoiceNumber = `INV-${datePart}-${randPart}`;
        activeSession.invoiceGeneratedAt = new Date();
      }
      const mappedMethod = paymentMethod === 'cash' || paymentMethod === 'counter' ? 'cash' : 'upi';
      activeSession.paymentMethod = mappedMethod;
      if (mappedMethod === 'upi') {
        activeSession.paymentStatus = 'paid';
        activeSession.status = 'paid';
        activeSession.transactionId = `TXN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
        activeSession.paidAt = new Date();
      } else {
        activeSession.paymentStatus = 'pending';
        activeSession.status = 'bill_generated';
      }
      await activeSession.save();
    }
  }

  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('order:created', order);
    io.to('role:kitchen').emit('order:created', order);
    io.to('role:waiter').emit('order:created', order);
    if (activeSession) {
      io.to('role:admin').emit('order:added-to-session', { sessionId: activeSession._id, order });
      io.to(`table:${verifiedTableNumber}`).emit('order:added-to-session', {
        sessionId: activeSession._id,
        order,
      });
      if (payNow) {
        io.to('role:admin').emit(
          activeSession.paymentStatus === 'paid' ? 'payment:completed' : 'bill:generated',
          { session: activeSession }
        );
      }
    }
  }

  res.status(201).json(
    new ApiResponse(
      201,
      {
        ...order.toObject(),
        invoiceNumber: activeSession?.invoiceNumber || null,
      },
      'Order placed'
    )
  );
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  ensureDb();
  const { id } = req.params;
  const { status } = req.body;

  const order = await Order.findOne({
    $or: [
      ...(mongoose.Types.ObjectId.isValid(id) ? [{ _id: id }] : []),
      { orderCode: id },
    ],
  });

  if (!order) throw new ApiError(404, 'Order not found.');

  const currentIdx = STATUS_SEQUENCE.indexOf(order.status);
  if (status) {
    const nextIdx = STATUS_SEQUENCE.indexOf(status);
    if (nextIdx === -1 || nextIdx < currentIdx) {
      throw new ApiError(400, `Invalid status transition from ${order.status} to ${status}.`);
    }
    order.status = status;
  } else if (currentIdx >= 0 && currentIdx < STATUS_SEQUENCE.length - 1) {
    order.status = STATUS_SEQUENCE[currentIdx + 1];
  }

  await order.save();

  const io = req.app.get('io');
  if (io) {
    io.to('role:admin').emit('order:statusChanged', order);
    io.to('role:kitchen').emit('order:statusChanged', order);
    io.to('role:waiter').emit('order:statusChanged', order);
    io.to(`table:${order.tableNumber}`).emit('order:statusChanged', order);
  }

  res.json(new ApiResponse(200, order, 'Order status updated'));
});
