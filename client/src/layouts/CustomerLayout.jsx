import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  Clock,
  LogIn,
  Menu,
  Receipt,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { Badge, DinezaLogo } from '../components';
import { CallWaiterModal } from '../components/customer/CallWaiterModal';
import { CartDrawer } from '../components/customer/CartDrawer';
import { CustomerFooter } from '../components/customer/CustomerFooter';
import { EASE_SMOOTH, PageTransition } from '../components/motion/MotionPrimitives';
import { selectCartCount, selectCartTotals } from '../redux/slices/cartSlice';
import { setCartDrawerOpen } from '../redux/slices/uiSlice';
import { formatCurrency } from '../utils/formatters';

export function CustomerLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
  const activeTable = useSelector((state) => state.ui.activeTableNumber);
  const qrToken = useSelector((state) => state.ui.qrToken);
  const cartCount = useSelector(selectCartCount);
  const totals = useSelector(selectCartTotals);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [waiterModalOpen, setWaiterModalOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-brand-50 text-brand-600 shadow-[inset_0_0_0_1px_rgba(232,93,42,0.2)]'
        : 'text-espresso-600 hover:bg-cream-100 hover:text-espresso-900'
    }`;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-cream-50 text-espresso-900">
      <header className="no-print sticky top-0 z-30 bg-cream-50/90 backdrop-blur-md border-b border-sand-200">
        <div className="w-full max-w-screen-2xl mx-auto px-3 sm:px-6 lg:px-10 h-16 sm:h-17 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link to="/" aria-label="DINEZA Home" className="inline-flex items-center shrink-0">
              <DinezaLogo size="md" compactOnMobile />
            </Link>
            <Badge variant="primary" className="inline-flex items-center gap-1 text-[11px] sm:text-xs shrink-0">
              {qrToken && <span className="w-1.5 h-1.5 rounded-full bg-basil-600" />}
              <span className="sm:hidden">{activeTable}</span>
              <span className="hidden sm:inline">Table {activeTable}</span>
            </Badge>
          </div>

          <nav className="hidden md:flex items-center gap-1.5">
            <NavLink to="/menu" className={navLinkClass}>
              <UtensilsCrossed size={15} />
              Menu
            </NavLink>
            <NavLink to="/track" className={navLinkClass}>
              <Clock size={15} />
              Track Order
            </NavLink>
            <NavLink to="/bill" className={navLinkClass}>
              <Receipt size={15} />
              Your Bill
            </NavLink>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sand-200 bg-white text-sm font-semibold text-espresso-900 hover:bg-cream-100 transition-colors"
            >
              <LogIn size={15} />
              Login
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setWaiterModalOpen(true)}
              aria-label="Call Waiter"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-brand-500/30 bg-brand-50 text-brand-600 text-xs sm:text-sm font-semibold hover:bg-brand-500 hover:text-white transition-colors cursor-pointer"
            >
              <BellRing size={15} />
              <span className="hidden sm:inline">Call Waiter</span>
            </button>

            <motion.button
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => dispatch(setCartDrawerOpen(true))}
              aria-label="Open cart"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-espresso-900 text-white text-sm font-semibold hover:bg-espresso-800 transition-colors cursor-pointer shadow-xs"
            >
              <ShoppingBag size={16} />
              <motion.span
                key={cartCount}
                initial={{ scale: 1.35 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                className="tabular-nums inline-block"
              >
                {cartCount}
              </motion.span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl border border-sand-200 bg-white text-espresso-900 cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: EASE_SMOOTH }}
              className="md:hidden overflow-hidden border-t border-sand-200 bg-white"
            >
              <div className="px-4 py-3 flex flex-col gap-1.5">
                <NavLink to="/menu" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                  <UtensilsCrossed size={15} /> Menu
                </NavLink>
                <NavLink to="/track" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                  <Clock size={15} /> Track Order
                </NavLink>
                <NavLink to="/bill" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                  <Receipt size={15} /> Your Bill
                </NavLink>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-espresso-900 hover:bg-cream-100"
                >
                  <LogIn size={15} /> Login
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 min-w-0 py-6 sm:py-7 pb-10 sm:pb-12">
        <div className="w-full max-w-screen-2xl mx-auto px-3 sm:px-6 lg:px-10 min-w-0">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </div>
      </main>

      <CustomerFooter />

      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="fixed bottom-4 inset-x-4 z-30 sm:hidden"
          >
            <button
              type="button"
              onClick={() => dispatch(setCartDrawerOpen(true))}
              className="w-full px-4 py-3.5 rounded-2xl bg-brand-500 text-white shadow-xl flex items-center justify-between font-semibold cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-sm">
                <ShoppingBag size={17} />
                {cartCount} {cartCount === 1 ? 'item' : 'items'} in cart
              </span>
              <span className="text-sm font-extrabold tabular-nums">
                View Cart &bull; {formatCurrency(totals.total)}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer />
      <CallWaiterModal isOpen={waiterModalOpen} onClose={() => setWaiterModalOpen(false)} />
    </div>
  );
}
