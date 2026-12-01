import { Link } from 'react-router-dom';
import { Activity, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { getDashboardRouteByRole, ROUTES } from '../../utils/constants.js';
import Button from '../common/Button/Button.jsx';

export function Navbar() {
  const { isAuthenticated, role } = useAuth();

  return (
    <header className="public-navbar">
      <div className="container public-navbar-inner">
        <Link to={ROUTES.HOME} className="brand-link">
          <span className="brand-mark" aria-hidden="true">
            <Activity size={20} />
          </span>
          <span>SmartMed HMS</span>
        </Link>

        <nav className="public-nav-actions" aria-label="Main navigation">
          {isAuthenticated ? (
            <Link to={getDashboardRouteByRole(role)}>
              <Button variant="primary" size="sm">
                <LayoutDashboard size={16} />
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to={ROUTES.LOGIN}>
                <Button variant="outline" size="sm">
                  <LogIn size={16} />
                  Sign In
                </Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button variant="primary" size="sm">
                  <UserPlus size={16} />
                  Patient Register
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
