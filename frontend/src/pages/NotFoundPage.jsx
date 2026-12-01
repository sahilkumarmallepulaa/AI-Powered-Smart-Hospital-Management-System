import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { getDashboardRouteByRole, ROUTES } from '../utils/constants.js';
import Card from '../components/common/Card/Card.jsx';
import Button from '../components/common/Button/Button.jsx';

export function NotFoundPage() {
  const { isAuthenticated, role } = useAuth();
  const backRoute = isAuthenticated ? getDashboardRouteByRole(role) : ROUTES.HOME;

  return (
    <div className="status-page">
      <Card elevated className="status-card">
        <div className="status-icon-circle status-icon-info" aria-hidden="true">
          <FileQuestion size={30} />
        </div>
        <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>
          404 — Page Not Found
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
          The requested page does not exist or has been moved.
        </p>

        <Link to={backRoute}>
          <Button variant="primary">
            {isAuthenticated ? 'Return to Dashboard' : 'Go to Home'}
          </Button>
        </Link>
      </Card>
    </div>
  );
}

export default NotFoundPage;
