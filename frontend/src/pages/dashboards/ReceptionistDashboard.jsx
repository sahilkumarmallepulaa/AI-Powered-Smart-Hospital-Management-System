import { ClipboardList, Stethoscope, UserCheck, Users } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';

export function ReceptionistDashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Reception Front-Desk Workspace</h1>
          <p className="dashboard-subtitle">
            Welcome, {user?.firstName || 'Coordinator'}. Daily patient check-in and queue coordination.
          </p>
        </div>
        <Badge variant="warning">RECEPTIONIST PORTAL</Badge>
      </div>

      <div className="stats-grid">
        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Appointment Queue</div>
              <div className="stat-value">Coordinated</div>
              <div className="stat-hint">Daily scheduling &amp; confirmations</div>
            </div>
            <ClipboardList size={22} color="var(--color-primary)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Patient Check-In</div>
              <div className="stat-value">Front Desk</div>
              <div className="stat-hint">Walk-in arrival registration</div>
            </div>
            <UserCheck size={22} color="var(--color-accent)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Doctor Availability</div>
              <div className="stat-value">Directory</div>
              <div className="stat-hint">Department schedules</div>
            </div>
            <Stethoscope size={22} color="var(--color-info)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Patient Registry</div>
              <div className="stat-value">Operational</div>
              <div className="stat-hint">Verified intake records</div>
            </div>
            <Users size={22} color="var(--color-success)" aria-hidden="true" />
          </div>
        </Card>
      </div>

      <div className="dashboard-grid-2">
        <Card
          title="Front-Desk Operations"
          subtitle="Scoped reception permissions"
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            This workspace supports check-in coordination and appointment scheduling while keeping
            sensitive patient clinical records restricted to authorized physicians and patients.
          </p>
        </Card>

        <Card title="Staff Profile" subtitle="Authenticated operator">
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'grid', gap: 'var(--space-2)' }}>
            <div>
              <strong>Operator:</strong> {user?.firstName} {user?.lastName}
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

export default ReceptionistDashboard;
