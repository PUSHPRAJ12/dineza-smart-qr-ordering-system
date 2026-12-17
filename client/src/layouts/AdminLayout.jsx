import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChefHat,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Receipt,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { Badge, DinezaLogo } from '../components';
import { EASE_SMOOTH, PageTransition } from '../components/motion/MotionPrimitives';
import { logout } from '../redux/slices/authSlice';

const NAV_LINKS = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/menu', end: false, icon: UtensilsCrossed, label: 'Menu & Categories' },
  { to: '/admin/orders', end: false, icon: ClipboardList, label: 'Orders' },
  { to: '/admin/billing', end: false, icon: Receipt, label: 'Billing & Feedback' },
  { to: '/admin/tables', end: false, icon: QrCode, label: 'Tables & QR' },
  { to: '/admin/staff', end: false, icon: Users, label: 'Staff' },
];

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const renderNavItems = () => (
    <>
      {NAV_LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors duration-200 group ${
                isActive ? 'text-brand-600 font-semibold' : 'text-espresso-600 hover:text-espresso-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="admin-active-pill"
                    transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                    className="absolute inset-0 rounded-xl bg-brand-50 shadow-[inset_3px_0_0_0_#E85D2A] -z-10"
                  />
                )}
                <Icon size={18} className="group-hover:scale-105 transition-transform" />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
      <Link
        to="/kitchen"
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-espresso-600 hover:bg-cream-100 hover:text-espresso-900 whitespace-nowrap transition-colors duration-200 group"
      >
        <ChefHat size={18} className="group-hover:scale-105 transition-transform" />
        <span>Kitchen Display</span>
      </Link>
    </>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip grid grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)] bg-cream-50">
      <aside className="hidden lg:flex bg-white border-r border-sand-200 p-5 flex-col gap-7 sticky top-0 h-screen">
        <Link to="/" aria-label="DINEZA Home" className="inline-flex items-center">
          <DinezaLogo size="md" />
        </Link>

        <nav className="flex flex-col gap-1.5 relative">{renderNavItems()}</nav>

        <div className="mt-auto pt-4 border-t border-sand-200 flex flex-col gap-2">
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand-200 bg-cream-50 text-sm font-semibold text-espresso-900 hover:bg-cream-100 hover:-translate-y-0.5 transition-all"
          >
            <ArrowLeft size={15} />
            Customer View
          </Link>
          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              navigate('/login');
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-crimson-600 hover:bg-crimson-50 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 sm:h-17 bg-white/95 backdrop-blur-md border-b border-sand-200 px-3 sm:px-7 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-sand-200 bg-cream-50 text-espresso-900 cursor-pointer shrink-0"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <h2 className="text-sm sm:text-lg font-extrabold text-espresso-900 truncate">
              Restaurant Management Console
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="success" className="hidden sm:inline-flex">
              <span className="w-1.5 h-1.5 rounded-full bg-basil-600" />
              Live Console
            </Badge>
            <Link
              to="/"
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand-200 text-xs font-semibold text-espresso-900"
            >
              <ArrowLeft size={14} /> Store
            </Link>
          </div>
        </header>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: EASE_SMOOTH }}
              className="lg:hidden overflow-hidden bg-white border-b border-sand-200"
            >
              <div className="p-4 flex flex-col gap-1.5">{renderNavItems()}</div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="p-3 sm:p-7 flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
