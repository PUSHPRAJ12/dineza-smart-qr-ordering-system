import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { CATEGORIES, MENU_ITEMS } from '../../data/menuData';
import { menuService } from '../../services/menuService';

const normalizeProduct = (doc) => ({
  ...doc,
  id: doc._id || doc.id,
  category: doc.categoryId?.slug || doc.category || 'mains',
  categoryName: doc.categoryId?.name || doc.categoryName || 'Menu',
  categoryIdValue: doc.categoryId?._id || doc.categoryId,
  isAvailable: doc.isAvailable !== false,
  sizes: doc.sizes || [],
  addons: doc.addons || [],
  spiceOptions: doc.spiceOptions || [],
});

const normalizeCategory = (doc) => ({
  ...doc,
  id: doc.slug || doc._id || doc.id,
  _id: doc._id || doc.id,
});

export const fetchCategories = createAsyncThunk(
  'menu/fetchCategories',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await menuService.listCategories(params);
      return (res.data || []).map(normalizeCategory);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to load categories');
    }
  }
);

export const fetchProducts = createAsyncThunk(
  'menu/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await menuService.listProducts(params);
      return (res.data || []).map(normalizeProduct);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to load products');
    }
  }
);

const menuSlice = createSlice({
  name: 'menu',
  initialState: {
    categories: CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({ ...c, _id: c.id })),
    products: MENU_ITEMS.map((item) => ({ ...item, _id: item.id, isAvailable: true })),
    status: 'idle',
    syncedWithDb: false,
    error: null,
  },
  reducers: {
    setLocalCategories(state, action) {
      state.categories = action.payload;
    },
    setLocalProducts(state, action) {
      state.products = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        if (action.payload.length > 0) {
          state.categories = action.payload;
          state.syncedWithDb = true;
        }
        state.status = 'succeeded';
      })
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        if (action.payload.length > 0) {
          state.products = action.payload;
          state.syncedWithDb = true;
        }
        state.status = 'succeeded';
      })
      .addCase(fetchProducts.rejected, (state) => {
        state.status = 'failed';
      });
  },
});

export const { setLocalCategories, setLocalProducts } = menuSlice.actions;
export default menuSlice.reducer;
