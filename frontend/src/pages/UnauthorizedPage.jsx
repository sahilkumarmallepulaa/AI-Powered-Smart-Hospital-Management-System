import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { getDashboardRouteByRole, ROUTES } from '../utils/constants.js';
import Card from '../components/common/Card/Card.jsx';
import Button from '../components/common/Button/Button.jsx';

export function UnauthorizedPage() {
  const { isAuthenticated, role, logout } = useAuth();
  const dashboardRoute = isAuthenticated ? getDashboardRouteByRole(role) : ROUTES.HOME;

  return (
    <div className="status-page">
      <Card elevated className="status-card">
        <div className="status-icon-circle status-icon-danger" aria-hidden="true">
          <ShieldAlert size={30} />
        </div>
        <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>
          403 — Access Denied
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
          You do not have permission to access this portal or resource with your current role
          {role ? ` (${role})` : ''}.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <Link to={dashboardRoute}>
            <Button variant="primary">Return to My Dashboard</Button>
          </Link>
          {isAuthenticated && (
            <Button variant="secondary" onClick={logout}>
              Sign Out
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default UnauthorizedPage;
