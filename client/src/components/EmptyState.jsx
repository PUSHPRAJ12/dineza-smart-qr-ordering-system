import React from 'react';

export function EmptyState({ icon: Icon, title, description, action, dark = false }) {
  return (
    <div
      className={`text-center px-6 py-10 border border-dashed rounded-2xl ${
        dark
          ? 'border-white/20 bg-espresso-800 text-cream-50'
          : 'border-sand-300 bg-white text-espresso-900'
      }`}
    >
      {Icon && (
        <div className="w-12 h-12 mx-auto mb-3.5 rounded-2xl bg-brand-50 text-brand-500 grid place-items-center">
          <Icon size={22} />
        </div>
      )}
      <h4 className="text-base font-bold mb-1.5">{title}</h4>
      {description && (
        <p
          className={`text-sm max-w-md mx-auto ${
            dark ? 'text-cream-100/75' : 'text-espresso-600'
          }`}
        >
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
