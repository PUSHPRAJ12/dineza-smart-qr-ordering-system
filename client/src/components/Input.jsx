import React from 'react';

export function Input({
  label,
  id,
  error,
  hint,
  className = '',
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      {label && (
        <label className="text-sm font-semibold text-espresso-900" htmlFor={inputId}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-espresso-900 placeholder:text-espresso-400 transition-all focus:outline-none focus:ring-3 focus:ring-brand-50 focus:border-brand-500 ${
          error ? 'border-crimson-600' : 'border-sand-300'
        }`.trim()}
        {...props}
      />
      {error ? (
        <span className="text-xs font-medium text-crimson-600">{error}</span>
      ) : (
        hint && <span className="text-xs text-espresso-600">{hint}</span>
      )}
    </div>
  );
}
