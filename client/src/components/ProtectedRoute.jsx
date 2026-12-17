import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader } from './index';

export function ProtectedRoute({ allowedRoles = [], children }) {
  const location = useLocation();
  const { user, status } = useSelector((state) => state.auth);

  if (status === 'loading') {
    return (
      <div className="min-h-screen grid place-items-center bg-cream-50">
        <Loader label="Verifying staff session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === 'admin' ? '/admin' : user.role === 'kitchen' ? '/kitchen' : '/waiter';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
