import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { orderService } from '../../services/orderService';

const normalizeOrder = (doc) => ({
  id: doc.orderCode || doc.id || doc._id,
  _id: doc._id,
  sessionId: doc.sessionId || null,
  invoiceNumber: doc.invoiceNumber || null,
  tableNumber: doc.tableNumber,
  customerName: doc.customerName,
  phone: doc.phone,
  diningMode: doc.diningMode,
  paymentMethod: doc.paymentMethod,
  paymentStatus: doc.paymentStatus || 'pending',
  status: doc.status,
  createdAt: doc.createdAt,
  estimatedMinutes: doc.estimatedMinutes || 15,
  items: (doc.items || []).map((item, idx) => ({
    ...item,
    cartKey: item.cartKey || `${item.dishId || item.name}-${idx}`,
  })),
  totals: doc.totals,
});

export const fetchOrders = createAsyncThunk('orders/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await orderService.list();
    return (res.data || []).map(normalizeOrder);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createOrderAsync = createAsyncThunk(
  'orders/create',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await orderService.create(payload);
      return normalizeOrder(res.data);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to place order');
    }
  }
);

export const advanceOrderStatusAsync = createAsyncThunk(
  'orders/advanceStatus',
  async (orderId, { rejectWithValue }) => {
    try {
      const res = await orderService.updateStatus(orderId);
      return normalizeOrder(res.data);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to update order status');
    }
  }
);

export const setOrderStatusAsync = createAsyncThunk(
  'orders/setStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const res = await orderService.updateStatus(orderId, status);
      return normalizeOrder(res.data);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to update order status');
    }
  }
);

const initialState = {
  orders: [],
  latestOrderId: null,
  status: 'idle',
  error: null,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    upsertOrderFromSocket(state, action) {
      const normalized = normalizeOrder(action.payload);
      const idx = state.orders.findIndex((o) => o.id === normalized.id);
      if (idx >= 0) {
        state.orders[idx] = normalized;
      } else {
        state.orders.unshift(normalized);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.orders = action.payload;
        if (action.payload.length > 0 && !state.latestOrderId) {
          state.latestOrderId = action.payload[0].id;
        }
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createOrderAsync.fulfilled, (state, action) => {
        state.orders.unshift(action.payload);
        state.latestOrderId = action.payload.id;
        state.error = null;
      })
      .addCase(advanceOrderStatusAsync.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o.id === action.payload.id);
        if (idx >= 0) state.orders[idx] = action.payload;
      })
      .addCase(setOrderStatusAsync.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o.id === action.payload.id);
        if (idx >= 0) state.orders[idx] = action.payload;
      });
  },
});

export const { upsertOrderFromSocket } = orderSlice.actions;
export default orderSlice.reducer;
