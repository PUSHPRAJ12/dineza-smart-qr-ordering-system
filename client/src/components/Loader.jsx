import React from 'react';

export function Loader({ label = 'Loading...', center = true }) {
  return (
    <div
      className={`flex items-center gap-2.5 py-3 text-espresso-600 ${
        center ? 'justify-center' : 'justify-start'
      }`}
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-r-transparent" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
