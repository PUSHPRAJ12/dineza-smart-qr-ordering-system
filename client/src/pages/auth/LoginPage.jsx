import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ChefHat, Lock, ShieldCheck, Utensils } from 'lucide-react';
import { Badge, Button, DinezaIcon, DinezaLogo, Input } from '../../components';
import { EASE_SMOOTH } from '../../components/motion/MotionPrimitives';
import { clearAuthError, loginAsync } from '../../redux/slices/authSlice';

const RESTAURANT_BG_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, status, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (user) {
      const dest =
        user.role === 'admin' ? '/admin' : user.role === 'kitchen' ? '/kitchen' : '/waiter';
      navigate(dest, { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(clearAuthError());
    dispatch(loginAsync({ email, password }));
  };

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-clip flex items-center justify-center p-4 sm:p-8 lg:px-12 bg-espresso-950">
      {/* Full-screen Restaurant Background Image */}
      <img
        src={RESTAURANT_BG_IMAGE}
        alt="Warm restaurant dining ambiance"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-espresso-950/85 via-espresso-900/75 to-espresso-950/85 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-8 lg:gap-12 items-center">
        {/* Left Editorial Brand Panel */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: EASE_SMOOTH }}
          className="hidden lg:flex flex-col gap-7 text-white pr-4"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-cream-100/80 hover:text-white w-fit transition-colors"
          >
            <ArrowLeft size={16} /> Back to Customer Menu
          </Link>

          <div className="flex flex-col gap-1.5">
            <DinezaLogo variant="dark" size="lg" />
            <div className="text-xs sm:text-sm text-[#D4AF6A] font-semibold tracking-wide pl-14">
              Smart QR Dining Platform
            </div>
          </div>

          <h1 className="text-4xl xl:text-[2.75rem] font-extrabold leading-[1.15] text-white">
            Seamless Coordination From Table to Kitchen
          </h1>
          <p className="text-base text-cream-100/85 leading-relaxed max-w-lg">
            Sign in to manage live table orders, track kitchen preparation tickets, and respond to
            instant guest assistance calls.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-1">
            {[
              { icon: ShieldCheck, label: 'Admin', desc: 'Menu, QR & Analytics' },
              { icon: ChefHat, label: 'Kitchen', desc: 'Live Prep Board' },
              { icon: Utensils, label: 'Waiter', desc: 'Table & Call Alerts' },
            ].map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.label}
                  className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15"
                >
                  <Icon size={20} className="text-brand-500 mb-2.5" />
                  <div className="text-base font-bold text-white">{role.label}</div>
                  <div className="text-xs text-cream-100/75 mt-1">{role.desc}</div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EASE_SMOOTH }}
          className="w-full max-w-lg mx-auto"
        >
          <div className="lg:hidden mb-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cream-100 hover:text-white"
            >
              <ArrowLeft size={16} /> Back to Customer Menu
            </Link>
          </div>

          <div className="bg-cream-50/98 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl p-7 sm:p-10 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <DinezaIcon size="md" className="lg:hidden" />
                <div>
                  <h2 className="text-2xl font-extrabold text-espresso-900">Staff Sign In</h2>
                  <p className="text-sm text-espresso-600 mt-0.5">Enter your staff credentials</p>
                </div>
              </div>
              <Badge variant="primary">Staff Only</Badge>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-crimson-50 border border-crimson-600/20 text-xs sm:text-sm font-semibold text-crimson-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <Input
                label="Staff Email"
                type="email"
                placeholder="name@dineza.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="[&_input]:py-3 [&_input]:text-base"
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="[&_input]:py-3 [&_input]:text-base"
                required
              />
              <Button
                type="submit"
                size="lg"
                loading={status === 'loading'}
                className="w-full mt-1 py-3.5 text-base"
              >
                <Lock size={17} />
                Sign In to Portal
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
