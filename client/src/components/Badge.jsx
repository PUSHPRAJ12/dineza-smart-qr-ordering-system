import React from 'react';

const BADGE_VARIANTS = {
  neutral: 'bg-cream-100 text-espresso-600',
  primary: 'bg-brand-50 text-brand-600',
  success: 'bg-basil-50 text-basil-600',
  warning: 'bg-saffron-50 text-saffron-600',
  danger: 'bg-crimson-50 text-crimson-600',
};

export function Badge({ children, variant = 'neutral', className = '', ...props }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold leading-none ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}
