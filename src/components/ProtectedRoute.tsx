import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireOfficer?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireOfficer = false,
}) => {
  const { user, token, loading, isOfficer } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
        <p className="text-sm font-medium text-slate-500">Checking authorization...</p>
      </div>
    );
  }

  // Not logged in -> Redirect to login page
  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Requires officer role, but user is not an officer -> Redirect to citizen dashboard
  if (requireOfficer && !isOfficer) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
