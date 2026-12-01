import { CalendarCheck, FileText, HeartPulse, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';

export function PatientDashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Patient Care Portal</h1>
          <p className="dashboard-subtitle">
            Welcome back, {user?.firstName || 'Patient'}. Manage your healthcare journey securely.
          </p>
        </div>
        <Badge variant="success">PATIENT PORTAL</Badge>
      </div>

      <div className="stats-grid">
        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Appointments</div>
              <div className="stat-value">Self-Service</div>
              <div className="stat-hint">Book &amp; manage hospital visits</div>
            </div>
            <CalendarCheck size={22} color="var(--color-primary)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">My Health Records</div>
              <div className="stat-value">Private EHR</div>
              <div className="stat-hint">Read-only access to your history</div>
            </div>
            <FileText size={22} color="var(--color-accent)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Symptom Checker</div>
              <div className="stat-value">Triage Support</div>
              <div className="stat-hint">Informational guidance &amp; urgency</div>
            </div>
            <HeartPulse size={22} color="var(--color-info)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Emergency Helpline</div>
              <div className="stat-value">Call 112</div>
              <div className="stat-hint">For life-threatening emergencies</div>
            </div>
            <ShieldAlert size={22} color="var(--color-danger)" aria-hidden="true" />
          </div>
        </Card>
      </div>

      <div className="dashboard-grid-2">
        <Card
          title="Upcoming Feature Integration"
          subtitle="Patient self-service workflows"
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Appointment booking, longitudinal EHR timeline, and the interactive Symptom Checker
            will be connected directly to your authenticated session in the next milestones.
          </p>
        </Card>

        <Card title="My Account Details" subtitle="Authenticated profile">
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'grid', gap: 'var(--space-2)' }}>
            <div>
              <strong>Name:</strong> {user?.firstName} {user?.lastName}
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

export default PatientDashboard;
