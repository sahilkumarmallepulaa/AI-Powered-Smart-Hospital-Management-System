import { Calendar, FileText, HeartPulse, Stethoscope } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';

export function DoctorDashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Doctor Clinical Workspace</h1>
          <p className="dashboard-subtitle">
            Welcome, Dr. {user?.lastName || user?.firstName || 'Physician'}. Patient consultations and records hub.
          </p>
        </div>
        <Badge variant="info">DOCTOR PORTAL</Badge>
      </div>

      <div className="stats-grid">
        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Appointments</div>
              <div className="stat-value">Schedule Ready</div>
              <div className="stat-hint">Confirmed &amp; completed visits</div>
            </div>
            <Calendar size={22} color="var(--color-primary)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Medical Records (EHR)</div>
              <div className="stat-value">Authorized</div>
              <div className="stat-hint">Consultation notes &amp; vitals</div>
            </div>
            <FileText size={22} color="var(--color-accent)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Symptom Assessments</div>
              <div className="stat-value">Care-Scoped</div>
              <div className="stat-hint">Accessible for active care patients</div>
            </div>
            <HeartPulse size={22} color="var(--color-danger)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Clinical Status</div>
              <div className="stat-value">On Duty</div>
              <div className="stat-hint">Role-protected workspace</div>
            </div>
            <Stethoscope size={22} color="var(--color-success)" aria-hidden="true" />
          </div>
        </Card>
      </div>

      <div className="dashboard-grid-2">
        <Card
          title="Clinical Access Policy"
          subtitle="Care-relationship privacy protection"
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Patient medical records and symptom triage assessments are gated by backend Spring
            Security and active care-relationship checks (confirmed or completed appointments).
          </p>
        </Card>

        <Card title="Clinician Account" subtitle="Verified profile details">
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'grid', gap: 'var(--space-2)' }}>
            <div>
              <strong>Clinician:</strong> {user?.firstName} {user?.lastName}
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

export default DoctorDashboard;
