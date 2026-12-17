import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';

const QR_STORAGE_KEY = 'tabletap_qr_session';

const loadPersistedQrSession = () => {
  try {
    const raw = sessionStorage.getItem(QR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.tableNumber && parsed?.qrToken) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
};

const savePersistedQrSession = (tableNumber, qrToken, verifiedTable) => {
  try {
    if (tableNumber && qrToken) {
      sessionStorage.setItem(
        QR_STORAGE_KEY,
        JSON.stringify({ tableNumber, qrToken, verifiedTable: verifiedTable || null })
      );
    } else {
      sessionStorage.removeItem(QR_STORAGE_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
};

export const verifyTableQrAsync = createAsyncThunk(
  'ui/verifyTableQr',
  async ({ table, token }, { rejectWithValue }) => {
    try {
      const res = await api.get('/tables/verify', { params: { table, token } });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const persisted = loadPersistedQrSession();

const initialState = {
  activeTableNumber: persisted?.tableNumber || 'T-04',
  qrToken: persisted?.qrToken || null,
  verifiedTable: persisted?.verifiedTable || null,
  qrStatus: persisted ? 'valid' : 'idle', // idle | verifying | valid | invalid
  qrError: null,
  sidebarOpen: true,
  cartDrawerOpen: false,
  toast: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveTable(state, action) {
      state.activeTableNumber = action.payload || 'T-04';
    },
    setQrSession(state, action) {
      state.qrStatus = 'valid';
      state.verifiedTable = action.payload;
      state.activeTableNumber = action.payload.tableNumber || state.activeTableNumber;
      state.qrToken = action.payload.qrToken || action.payload.token || null;
      state.qrError = null;
      savePersistedQrSession(state.activeTableNumber, state.qrToken, state.verifiedTable);
    },
    clearQrSession(state) {
      state.qrStatus = 'idle';
      state.verifiedTable = null;
      state.qrToken = null;
      state.qrError = null;
      savePersistedQrSession(null, null, null);
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setCartDrawerOpen(state, action) {
      state.cartDrawerOpen = Boolean(action.payload);
    },
    showToast(state, action) {
      const payload =
        typeof action.payload === 'string' ? { message: action.payload } : action.payload;
      state.toast = {
        id: Date.now(),
        message: payload.message,
        tone: payload.tone || 'success',
      };
    },
    clearToast(state) {
      state.toast = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifyTableQrAsync.pending, (state) => {
        state.qrStatus = 'verifying';
        state.qrError = null;
      })
      .addCase(verifyTableQrAsync.fulfilled, (state, action) => {
        state.qrStatus = 'valid';
        state.verifiedTable = action.payload;
        state.activeTableNumber = action.payload.tableNumber;
        state.qrToken = action.payload.qrToken;
        state.qrError = null;
        savePersistedQrSession(action.payload.tableNumber, action.payload.qrToken, action.payload);
      })
      .addCase(verifyTableQrAsync.rejected, (state, action) => {
        state.qrStatus = 'invalid';
        state.verifiedTable = null;
        state.qrToken = null;
        state.qrError = action.payload || 'Invalid or inactive table QR';
        savePersistedQrSession(null, null, null);
      });
  },
});

export const {
  setActiveTable,
  setQrSession,
  clearQrSession,
  toggleSidebar,
  setCartDrawerOpen,
  showToast,
  clearToast,
} = uiSlice.actions;
export default uiSlice.reducer;
