import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts';
import FullPageLoader from '../ui/FullPageLoader';

export default function GuestRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <FullPageLoader />;
  }

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/profile';
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
