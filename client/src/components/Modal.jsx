import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from './Button';
import { EASE_SMOOTH } from './motion/MotionPrimitives';

export function Modal({ isOpen, onClose, title, children, footer }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-espresso-950/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-sand-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-sand-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-espresso-900">{title}</h3>
              <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close modal">
                <X size={18} />
              </Button>
            </div>
            <div className="p-6">{children}</div>
            {footer && (
              <div className="px-6 py-4 border-t border-sand-200 bg-cream-50 flex justify-end gap-3">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
