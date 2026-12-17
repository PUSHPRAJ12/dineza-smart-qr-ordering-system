import React from 'react';

const ICON_SIZES = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
};

const WORDMARK_WIDTHS = {
  sm: 'w-20',
  md: 'w-24 sm:w-28',
  lg: 'w-32 sm:w-36',
};

/**
 * Standalone DINEZA geometric plate-rim "D" emblem for favicons, badges, and compact bars.
 */
export function DinezaIcon({ size = 'md', variant = 'badge', className = '' }) {
  const sizeCls = ICON_SIZES[size] || ICON_SIZES.md;

  if (variant === 'badge') {
    return (
      <span
        className={`${sizeCls} rounded-xl bg-[#1E1B18] border border-[#D4AF6A]/45 grid place-items-center shadow-[0_4px_14px_rgba(30,27,24,0.22)] shrink-0 ${className}`.trim()}
      >
        <svg viewBox="0 0 64 64" className="w-[68%] h-[68%]" fill="none" aria-hidden="true">
          <path d="M18 16 V48" stroke="#FAF7F2" strokeWidth="4.4" strokeLinecap="square" />
          <path
            d="M25 16 H34 C45 16 50 22.8 50 32 C50 41.2 45 48 34 48 H25"
            stroke="#FAF7F2"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d="M28 24 H33 C39.5 24 42.5 27.2 42.5 32 C42.5 36.8 39.5 40 33 40 H28"
            stroke="#D4AF6A"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${sizeCls} shrink-0 ${className}`.trim()}
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="60" height="60" rx="16" stroke="#D4AF6A" strokeWidth="2" strokeOpacity="0.65" />
      <path d="M18 16 V48" stroke="currentColor" strokeWidth="4.2" strokeLinecap="square" />
      <path
        d="M25 16 H34 C45 16 50 22.8 50 32 C50 41.2 45 48 34 48 H25"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M28 24 H33 C39.5 24 42.5 27.2 42.5 32 C42.5 36.8 39.5 40 33 40 H28"
        stroke="#D4AF6A"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Custom geometric DINEZA wordmark + geometric "D" emblem without any sub-label.
 */
export function DinezaLogo({
  variant = 'light',
  size = 'md',
  showIcon = true,
  compactOnMobile = false,
  className = '',
}) {
  const isDark = variant === 'dark';
  const ink = isDark ? '#FAF7F2' : '#1E1B18';
  const gold = '#D4AF6A';
  const bronze = isDark ? '#D4AF6A' : '#9C6B3B';
  const wordmarkCls = WORDMARK_WIDTHS[size] || WORDMARK_WIDTHS.md;

  return (
    <span className={`inline-flex items-center gap-2.5 select-none group ${className}`.trim()}>
      {showIcon && (
        <DinezaIcon
          size={size}
          variant="badge"
          className="group-hover:scale-105 transition-transform duration-200"
        />
      )}

      <svg
        viewBox="0 0 322 56"
        className={`${compactOnMobile ? 'w-[78px] sm:w-28' : wordmarkCls} h-auto`}
        fill="none"
        role="img"
        aria-label="DINEZA"
      >
        {/* D: open architectural stem + concentric plate-rim arc */}
        <path d="M8 10 V46" stroke={ink} strokeWidth="3.6" strokeLinecap="square" />
        <path
          d="M15 10 H25 C37.5 10 44 17.5 44 28 C44 38.5 37.5 46 25 46 H15"
          stroke={ink}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M19 17.5 H24.5 C32 17.5 36 21.8 36 28 C36 34.2 32 38.5 24.5 38.5 H19"
          stroke={bronze}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* I: precision column with chamfered bronze caps */}
        <path d="M70 10 V46" stroke={ink} strokeWidth="3.6" strokeLinecap="square" />
        <path d="M65.5 10 H74.5 M65.5 46 H74.5" stroke={bronze} strokeWidth="2.2" strokeLinecap="round" />

        {/* N: continuous mitered geometric N */}
        <path
          d="M98 46 V10 L130 46 V10"
          stroke={ink}
          strokeWidth="3.6"
          strokeLinejoin="bevel"
          strokeLinecap="square"
        />

        {/* E: detached architectural spine + bronze center horizon */}
        <path d="M156 10 V46" stroke={ink} strokeWidth="3.6" strokeLinecap="square" />
        <path d="M163 10 H189" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
        <path d="M163 28 H183" stroke={bronze} strokeWidth="3.1" strokeLinecap="round" />
        <path d="M163 46 H189" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />

        {/* Z: signature angled bars + champagne-gold diagonal slash */}
        <path d="M212 10 H248" stroke={ink} strokeWidth="3.6" strokeLinecap="square" />
        <path d="M248 10 L212 46" stroke={gold} strokeWidth="4" strokeLinecap="square" />
        <path d="M212 46 H248" stroke={ink} strokeWidth="3.6" strokeLinecap="square" />

        {/* A: open apex with floating champagne-gold diamond keystone */}
        <path
          d="M270 46 L290 10 L310 46"
          stroke={ink}
          strokeWidth="3.6"
          strokeLinejoin="bevel"
          strokeLinecap="square"
        />
        <path d="M290 27 L294 31 L290 35 L286 31 Z" fill={gold} />
      </svg>
    </span>
  );
}
