import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { normalizeRole, ROUTES } from '../utils/constants.js';
import Spinner from '../components/common/Spinner/Spinner.jsx';

/**
 * Client-side navigation guard for UX convenience.
 * Backend Spring Security (@PreAuthorize, SecurityConfig, JWT filter) remains
 * the sole authoritative enforcement boundary.
 */
export function ProtectedRoute({ allowedRoles = [] }) {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Spinner fullScreen text="Verifying session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0) {
    const normalizedUserRole = normalizeRole(role);
    const normalizedAllowed = allowedRoles.map((r) => normalizeRole(r));
    if (!normalizedAllowed.includes(normalizedUserRole)) {
      return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
    }
  }

  return <Outlet />;
}

export default ProtectedRoute;
