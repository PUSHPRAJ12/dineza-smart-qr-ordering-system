import React from 'react';
import { motion } from 'framer-motion';

const VARIANT_CLASSES = {
  primary:
    'bg-brand-500 text-white shadow-[0_4px_14px_rgba(232,93,42,0.28)] hover:bg-brand-600',
  secondary: 'bg-cream-100 text-espresso-900 hover:bg-sand-200',
  outline: 'bg-white border-sand-200 text-espresso-900 hover:bg-cream-50 hover:border-sand-300',
  ghost: 'bg-transparent text-espresso-600 hover:bg-cream-100 hover:text-espresso-900',
  danger: 'bg-crimson-600 text-white hover:brightness-95',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-1.5 text-xs sm:text-sm rounded-xl',
  md: 'px-4.5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-2xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      whileHover={isDisabled ? undefined : { y: -1.5 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center justify-center gap-2 border border-transparent font-semibold whitespace-nowrap cursor-pointer transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`.trim()}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </motion.button>
  );
}
