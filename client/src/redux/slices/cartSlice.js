import { createSlice } from '@reduxjs/toolkit';
import { calculateItemUnitPrice } from '../../utils/formatters';

const COUPONS = {
  TABLE10: 0.1,
  WELCOME15: 0.15,
};

const initialState = {
  items: [],
  couponCode: '',
  discountRate: 0,
};

const buildCartKey = (dishId, sizeId, addons = [], spiceLevel = '', notes = '') => {
  const addonIds = addons
    .map((a) => a.id)
    .sort()
    .join(',');
  return `${dishId}__${sizeId || 'default'}__${addonIds}__${spiceLevel}__${notes.trim()}`;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { dish, selectedSize, selectedAddons = [], spiceLevel = '', notes = '', quantity = 1 } =
        action.payload;

      const size = selectedSize || dish.sizes?.[0] || null;
      const cartKey = buildCartKey(dish.id, size?.id, selectedAddons, spiceLevel, notes);
      const unitPrice = calculateItemUnitPrice(dish, size, selectedAddons);

      const existing = state.items.find((entry) => entry.cartKey === cartKey);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({
          cartKey,
          dishId: dish.id,
          name: dish.name,
          image: dish.image || '',
          icon: dish.icon,
          isVeg: dish.isVeg,
          unitPrice,
          quantity,
          selectedSize: size,
          selectedAddons,
          spiceLevel,
          notes: notes.trim(),
        });
      }
    },
    updateCartQuantity(state, action) {
      const { cartKey, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.cartKey !== cartKey);
        return;
      }
      const target = state.items.find((entry) => entry.cartKey === cartKey);
      if (target) {
        target.quantity = quantity;
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((entry) => entry.cartKey !== action.payload);
    },
    applyCoupon(state, action) {
      const normalized = (action.payload || '').trim().toUpperCase();
      if (COUPONS[normalized]) {
        state.couponCode = normalized;
        state.discountRate = COUPONS[normalized];
      } else {
        state.couponCode = '';
        state.discountRate = 0;
      }
    },
    clearCoupon(state) {
      state.couponCode = '';
      state.discountRate = 0;
    },
    clearCart(state) {
      state.items = [];
      state.couponCode = '';
      state.discountRate = 0;
    },
  },
});

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  applyCoupon,
  clearCoupon,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartTotals = (state) => {
  const subtotal = state.cart.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const discount = Math.round(subtotal * (state.cart.discountRate || 0));
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.05);
  const total = taxable + tax;
  return {
    subtotal,
    discount,
    tax,
    total,
    couponCode: state.cart.couponCode,
  };
};

export default cartSlice.reducer;
