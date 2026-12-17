import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  FoodImage,
  Input,
} from '../../components';
import { VegIndicator } from '../../components/customer/VegIndicator';
import {
  applyCoupon,
  clearCoupon,
  removeFromCart,
  selectCartItems,
  selectCartTotals,
  updateCartQuantity,
} from '../../redux/slices/cartSlice';
import { formatCurrency } from '../../utils/formatters';

export function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const activeTable = useSelector((state) => state.ui.activeTableNumber);
  const [couponInput, setCouponInput] = useState(totals.couponCode || '');
  const [couponFeedback, setCouponFeedback] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === 'TABLE10' || code === 'WELCOME15') {
      dispatch(applyCoupon(code));
      setCouponFeedback(`Coupon ${code} applied!`);
    } else {
      dispatch(clearCoupon());
      setCouponFeedback('Try code TABLE10 (10% off) or WELCOME15 (15% off).');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-8 animate-fade-in">
        <EmptyState
          icon={ShoppingBag}
          title="Your table cart is empty"
          description="Explore our freshly prepared menu and add dishes to your order."
          action={<Button onClick={() => navigate('/menu')}>Browse Menu</Button>}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">Your Cart</h1>
          <p className="text-sm text-espresso-600 mt-1">
            Review customized items before sending to kitchen for Table {activeTable}.
          </p>
        </div>
        <Link
          to="/menu"
          className="text-sm font-semibold text-brand-500 hover:text-brand-600"
        >
          + Add more items
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <Card>
          <CardHeader>
            <strong>Order Items ({items.length})</strong>
            <Badge variant="primary">Table {activeTable}</Badge>
          </CardHeader>
          <CardBody className="flex flex-col divide-y divide-sand-200 p-0">
            {items.map((item) => (
              <div
                key={item.cartKey}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-cream-50/60 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <FoodImage
                    dish={{ name: item.name, image: item.image, icon: item.icon }}
                    className="w-16 h-16 rounded-xl shrink-0"
                  />
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <VegIndicator isVeg={item.isVeg} />
                      <span className="font-bold text-espresso-900">{item.name}</span>
                    </div>
                    <div className="text-xs text-espresso-600">
                      {item.selectedSize?.label}
                      {item.spiceLevel ? ` • Spice: ${item.spiceLevel}` : ''}
                    </div>
                    {item.selectedAddons?.length > 0 && (
                      <div className="text-xs text-espresso-600">
                        Add-ons: {item.selectedAddons.map((a) => a.label).join(', ')}
                      </div>
                    )}
                    {item.notes && (
                      <div className="text-xs italic text-espresso-600">
                        Note: &ldquo;{item.notes}&rdquo;
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center gap-2 bg-cream-100 border border-sand-200 rounded-xl px-2 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateCartQuantity({
                            cartKey: item.cartKey,
                            quantity: item.quantity - 1,
                          })
                        )
                      }
                      className="p-1 text-espresso-600 hover:text-espresso-900 cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-5 text-center text-sm font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateCartQuantity({
                            cartKey: item.cartKey,
                            quantity: item.quantity + 1,
                          })
                        )
                      }
                      className="p-1 text-espresso-600 hover:text-espresso-900 cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="w-20 text-right font-bold tabular-nums text-espresso-900">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item.cartKey))}
                    className="text-espresso-400 hover:text-crimson-600 p-1 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <strong>Bill Summary</strong>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <form onSubmit={handleApplyCoupon} className="flex gap-2 items-start">
              <div className="flex-1">
                <Input
                  placeholder="Promo code (e.g. TABLE10)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary">
                <Tag size={15} />
                Apply
              </Button>
            </form>
            {couponFeedback && (
              <p className="text-xs font-medium text-espresso-600">{couponFeedback}</p>
            )}

            <div className="flex flex-col gap-2.5 pt-2 border-t border-sand-200 text-sm">
              <div className="flex justify-between text-espresso-600">
                <span>Item Subtotal</span>
                <span className="tabular-nums font-semibold">{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-basil-600">
                  <span>Promo Discount ({totals.couponCode})</span>
                  <span className="tabular-nums font-semibold">
                    -{formatCurrency(totals.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-espresso-600">
                <span>Restaurant GST (5%)</span>
                <span className="tabular-nums font-semibold">{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-espresso-900 pt-3 border-t border-sand-200">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <Button size="lg" className="w-full group" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
              <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
