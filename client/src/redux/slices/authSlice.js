import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';

export const loginAsync = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await authService.login(credentials);
      sessionStorage.setItem('tabletap_token', res.data.token);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchMeAsync = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const res = await authService.me();
    return res.data.user;
  } catch (err) {
    sessionStorage.removeItem('tabletap_token');
    return rejectWithValue(err.message);
  }
});

const initialState = {
  user: null,
  token: sessionStorage.getItem('tabletap_token') || null,
  status: sessionStorage.getItem('tabletap_token') ? 'loading' : 'anonymous',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      sessionStorage.removeItem('tabletap_token');
      state.user = null;
      state.token = null;
      state.status = 'anonymous';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.status = 'authenticated';
        state.error = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.status = 'anonymous';
        state.error = action.payload || 'Login failed';
      })
      .addCase(fetchMeAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'authenticated';
      })
      .addCase(fetchMeAsync.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.status = 'anonymous';
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
