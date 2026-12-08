import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import type { UserRole } from '../types';

interface Props {
  children: React.ReactNode;
  roles?: UserRole[];
  loginPath?: string;
}

const ProtectedRoute: React.FC<Props> = ({ children, roles, loginPath = '/login' }) => {
  const { user, loading } = useAuth();
  const loc = useLocation();

  if (loading) {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={loginPath} replace state={{ from: loc.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    if (user.role === 'user') {
      return <Navigate to="/assinatura" replace />;
    }
    return <Navigate to={loginPath} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
