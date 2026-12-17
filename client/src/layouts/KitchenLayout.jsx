import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, ChefHat, LogOut } from 'lucide-react';
import { Badge, DinezaLogo } from '../components';
import { logout } from '../redux/slices/authSlice';

export function KitchenLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const orders = useSelector((state) => state.orders.orders);
  const activeCount = orders.filter((o) => o.status !== 'served').length;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-cream-50 text-espresso-900 flex flex-col">
      <header className="sticky top-0 z-20 h-16 sm:h-17 px-3 sm:px-6 bg-espresso-900 text-white border-b border-espresso-800 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <Link to="/" aria-label="DINEZA Home" className="inline-flex items-center shrink-0">
            <DinezaLogo variant="dark" size="sm" compactOnMobile />
          </Link>
          <span className="hidden sm:inline-block h-6 w-px bg-white/15" />
          <div className="hidden sm:block min-w-0">
            <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5 truncate">
              <ChefHat size={15} className="text-[#D4AF6A] shrink-0" />
              Kitchen Display System
            </h2>
            <p className="text-[11px] text-cream-100/70 truncate">
              Live prep tickets &amp; station handoff
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Badge variant="warning" className="text-[11px] sm:text-xs">
            {activeCount} <span className="hidden xs:inline sm:inline">Active</span>
            <span className="hidden md:inline"> Tickets</span>
          </Badge>
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            Admin
          </Link>
          <Link
            to="/"
            aria-label="Exit KDS"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-white/20 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Exit KDS</span>
          </Link>
          <button
            type="button"
            aria-label="Logout"
            onClick={() => {
              dispatch(logout());
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-white/20 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="p-3 sm:p-6 flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
