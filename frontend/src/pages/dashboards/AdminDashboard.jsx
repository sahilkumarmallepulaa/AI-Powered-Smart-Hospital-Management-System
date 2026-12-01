import { ShieldCheck, Stethoscope, Users, FileText } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';

export function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Administration Overview</h1>
          <p className="dashboard-subtitle">
            Welcome, {user?.firstName || 'Administrator'}. Hospital operations &amp; access oversight.
          </p>
        </div>
        <Badge variant="danger">ADMIN ACCESS</Badge>
      </div>

      <div className="stats-grid">
        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">User Accounts</div>
              <div className="stat-value">RBAC Active</div>
              <div className="stat-hint">Role-scoped account provisioning</div>
            </div>
            <Users size={22} color="var(--color-primary)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Doctor Directory</div>
              <div className="stat-value">Managed</div>
              <div className="stat-hint">Clinical staff &amp; department setup</div>
            </div>
            <Stethoscope size={22} color="var(--color-accent)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">EHR &amp; Triage Governance</div>
              <div className="stat-value">Audited</div>
              <div className="stat-hint">Immutable clinical audit history</div>
            </div>
            <FileText size={22} color="var(--color-info)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Security Posture</div>
              <div className="stat-value">JWT + BCrypt</div>
              <div className="stat-hint">Server-enforced endpoint security</div>
            </div>
            <ShieldCheck size={22} color="var(--color-success)" aria-hidden="true" />
          </div>
        </Card>
      </div>

      <div className="dashboard-grid-2">
        <Card
          title="Administrative Scope"
          subtitle="Hospital management modules planned for upcoming milestones"
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            This workspace is strictly restricted to users holding the <strong>ADMIN</strong> role.
            Staff onboarding, doctor provisioning, and department configuration workflows will be
            connected here in upcoming frontend milestones.
          </p>
        </Card>

        <Card title="Authenticated Session" subtitle="Verified account metadata">
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'grid', gap: 'var(--space-2)' }}>
            <div>
              <strong>Account Holder:</strong> {user?.firstName} {user?.lastName}
            </div>
            <div>
              <strong>Email:</strong> {user?.email}
            </div>
            <div>
              <strong>Role:</strong> {user?.role}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AdminDashboard;
