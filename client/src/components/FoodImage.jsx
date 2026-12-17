import React, { useEffect, useState } from 'react';
import { getDishImageUrl } from '../utils/foodImages';

export function FoodImage({
  dish,
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackIcon = '🍽️',
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src || getDishImageUrl(dish);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${
        dish?.accent || 'from-brand-50 to-cream-100'
      } ${className}`.trim()}
    >
      {!failed && resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={alt || dish?.name || 'Dish'}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${imgClassName}`.trim()}
        />
      ) : (
        <div className="w-full h-full grid place-items-center text-4xl">
          <span aria-hidden="true">{dish?.icon || fallbackIcon}</span>
        </div>
      )}
    </div>
  );
}
