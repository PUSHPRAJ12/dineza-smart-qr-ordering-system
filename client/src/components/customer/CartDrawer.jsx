import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Button, EmptyState, FoodImage } from '../index';
import { VegIndicator } from './VegIndicator';
import { EASE_SMOOTH } from '../motion/MotionPrimitives';
import {
  removeFromCart,
  selectCartItems,
  selectCartTotals,
  updateCartQuantity,
} from '../../redux/slices/cartSlice';
import { setCartDrawerOpen } from '../../redux/slices/uiSlice';
import { formatCurrency } from '../../utils/formatters';

export function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.ui.cartDrawerOpen);
  const tableNumber = useSelector((state) => state.ui.activeTableNumber);
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);

  const close = () => dispatch(setCartDrawerOpen(false));

  const goTo = (path) => {
    close();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-espresso-950/50 backdrop-blur-xs flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: EASE_SMOOTH }}
            className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-sand-200"
          >
            <div className="px-5 py-4 border-b border-sand-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-espresso-900">Your Table Cart</h3>
                <p className="text-xs text-espresso-600">Dining at Table {tableNumber}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={close} aria-label="Close cart drawer">
                <X size={18} />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
              {items.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="Your cart is empty"
                  description="Browse our chef-crafted menu and add dishes to your table order."
                  action={<Button onClick={() => goTo('/menu')}>Browse Menu</Button>}
                />
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.cartKey}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                      className="p-3.5 rounded-2xl border border-sand-200 bg-cream-50/70 flex gap-3 hover:border-sand-300"
                    >
                      <FoodImage
                        dish={{ name: item.name, image: item.image, icon: item.icon }}
                        className="w-16 h-16 rounded-xl shrink-0"
                      />

                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <VegIndicator isVeg={item.isVeg} />
                            <span className="text-sm font-bold text-espresso-900 truncate">
                              {item.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => dispatch(removeFromCart(item.cartKey))}
                            className="text-espresso-400 hover:text-crimson-600 p-0.5 cursor-pointer shrink-0"
                            aria-label="Remove item"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="text-xs text-espresso-600">
                          {item.selectedSize?.label}
                          {item.spiceLevel ? ` • ${item.spiceLevel}` : ''}
                        </div>

                        {item.selectedAddons?.length > 0 && (
                          <div className="text-[11px] text-espresso-600 truncate">
                            + {item.selectedAddons.map((a) => a.label).join(', ')}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center gap-2 bg-white border border-sand-200 rounded-lg px-2 py-0.5">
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
                              <Minus size={12} />
                            </button>
                            <motion.span
                              key={item.quantity}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              transition={{ duration: 0.16 }}
                              className="text-xs font-bold tabular-nums w-4 text-center"
                            >
                              {item.quantity}
                            </motion.span>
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
                              <Plus size={12} />
                            </button>
                          </div>

                          <span className="text-sm font-extrabold tabular-nums text-espresso-900">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-sand-200 bg-cream-50 flex flex-col gap-3">
                <div className="flex justify-between text-sm text-espresso-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-semibold">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-espresso-600">
                  <span>GST (5%)</span>
                  <span className="tabular-nums font-semibold">{formatCurrency(totals.tax)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-espresso-900 pt-2 border-t border-sand-200">
                  <span>Grand Total</span>
                  <span className="tabular-nums">{formatCurrency(totals.total)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Button variant="outline" onClick={() => goTo('/cart')}>
                    View Cart
                  </Button>
                  <Button onClick={() => goTo('/checkout')} className="group">
                    Checkout
                    <ArrowRight
                      size={15}
                      className="group-hover:translate-x-0.5 transition-transform"
                    />
                  </Button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
