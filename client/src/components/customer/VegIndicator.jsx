import React from 'react';

export function VegIndicator({ isVeg }) {
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-4 h-4 rounded-sm border ${
        isVeg ? 'border-basil-600' : 'border-crimson-600'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          isVeg ? 'bg-basil-600' : 'bg-crimson-600'
        }`}
      />
    </span>
  );
}
