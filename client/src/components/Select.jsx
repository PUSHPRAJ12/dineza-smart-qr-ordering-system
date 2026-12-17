import React from 'react';

export function Select({
  label,
  id,
  error,
  options = [],
  className = '',
  children,
  ...props
}) {
  const selectId = id || props.name;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      {label && (
        <label className="text-sm font-semibold text-espresso-900" htmlFor={selectId}>
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-espresso-900 transition-all focus:outline-none focus:ring-3 focus:ring-brand-50 focus:border-brand-500 ${
          error ? 'border-crimson-600' : 'border-sand-300'
        }`.trim()}
        {...props}
      >
        {options.length > 0
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
      {error && <span className="text-xs font-medium text-crimson-600">{error}</span>}
    </div>
  );
}
