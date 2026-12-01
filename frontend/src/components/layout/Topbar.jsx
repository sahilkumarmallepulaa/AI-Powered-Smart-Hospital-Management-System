import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../utils/constants.js';
import Badge from '../common/Badge/Badge.jsx';
import Button from '../common/Button/Button.jsx';

const ROLE_PORTAL_TITLES = {
  [ROLES.ADMIN]: 'Administration Portal',
  [ROLES.DOCTOR]: 'Doctor Clinical Portal',
  [ROLES.PATIENT]: 'Patient Care Portal',
  [ROLES.RECEPTIONIST]: 'Reception Front-Desk Portal',
};

const ROLE_BADGE_VARIANTS = {
  [ROLES.ADMIN]: 'danger',
  [ROLES.DOCTOR]: 'info',
  [ROLES.PATIENT]: 'success',
  [ROLES.RECEPTIONIST]: 'warning',
};

export function Topbar({ onMenuClick }) {
  const { user, role, logout } = useAuth();

  const fullName = user
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email
    : 'User';

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() ||
      (user.email?.[0] || 'U').toUpperCase()
    : 'U';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <span className="topbar-title">
          {ROLE_PORTAL_TITLES[role] || 'Hospital Management Portal'}
        </span>
      </div>

      <div className="topbar-right">
        {role && (
          <Badge variant={ROLE_BADGE_VARIANTS[role] || 'neutral'}>{role}</Badge>
        )}

        <div className="user-chip">
          <div className="user-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="user-meta">
            <span className="user-name">{fullName}</span>
            {user?.email && <span className="user-email">{user.email}</span>}
          </div>
        </div>

        <Button variant="secondary" size="sm" onClick={logout}>
          <LogOut size={15} />
          <span>Sign Out</span>
        </Button>
      </div>
    </header>
  );
}

export default Topbar;
