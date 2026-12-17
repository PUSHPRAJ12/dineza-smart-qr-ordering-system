import React from 'react';

export function Card({ children, interactive = false, className = '', ...props }) {
  return (
    <div
      className={`bg-white border border-sand-200 rounded-2xl shadow-[0_2px_10px_rgba(37,34,31,0.04)] transition-all duration-300 ease-out ${
        interactive
          ? 'hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(37,34,31,0.09)] hover:border-sand-300'
          : ''
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div
      className={`px-5 py-4 border-b border-sand-200 flex items-center justify-between gap-4 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardBody({ children, className = '', ...props }) {
  return (
    <div className={`p-5 ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={`px-5 py-3.5 border-t border-sand-200 bg-cream-50 rounded-b-2xl ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
