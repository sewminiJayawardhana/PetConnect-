import { Navigate, Outlet } from 'react-router-dom';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types/user.types';

export function RoleBasedRoute({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={APP_ROUTES.UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}
