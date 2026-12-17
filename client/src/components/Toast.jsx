import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';
import { clearToast } from '../redux/slices/uiSlice';
import { EASE_SMOOTH } from './motion/MotionPrimitives';

export function Toast() {
  const dispatch = useDispatch();
  const toast = useSelector((state) => state.ui.toast);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      dispatch(clearToast());
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.22, ease: EASE_SMOOTH }}
          className="fixed bottom-5 right-5 z-50 max-w-sm"
        >
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-espresso-900 text-white shadow-xl border border-white/10">
            {toast.tone === 'info' ? (
              <Info size={18} className="text-saffron-600 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="text-basil-600 shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => dispatch(clearToast())}
              className="text-cream-100/60 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
