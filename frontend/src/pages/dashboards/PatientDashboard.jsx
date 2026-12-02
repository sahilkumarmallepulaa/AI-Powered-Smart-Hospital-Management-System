import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  FileText,
  HeartPulse,
  RefreshCw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { patientService } from '../../services/patientService.js';
import { appointmentService } from '../../services/appointmentService.js';
import { medicalRecordService } from '../../services/medicalRecordService.js';
import { symptomAssessmentService } from '../../services/symptomAssessmentService.js';
import { ROUTES } from '../../utils/constants.js';
import { formatDate, formatTime } from '../../utils/formatters.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';
import Button from '../../components/common/Button/Button.jsx';
import Alert from '../../components/common/Alert/Alert.jsx';
import Spinner from '../../components/common/Spinner/Spinner.jsx';
import '../patient/PatientPages.css';

const STATUS_BADGE_VARIANTS = {
  CONFIRMED: 'success',
  PENDING: 'warning',
  COMPLETED: 'info',
  CANCELLED: 'neutral',
  REJECTED: 'danger',
  EMERGENCY: 'danger',
  URGENT: 'warning',
  ROUTINE: 'info',
  SELF_CARE: 'success',
};

export function PatientDashboard() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileMissing, setProfileMissing] = useState(false);
  const [patientProfile, setPatientProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [assessments, setAssessments] = useState([]);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    setProfileMissing(false);

    try {
      const profile = await patientService.getMyProfile();
      setPatientProfile(profile);

      const [apptsRes, recordsRes, assessmentsRes] = await Promise.allSettled([
        appointmentService.getMyAppointments(),
        medicalRecordService.getMyMedicalRecords(),
        symptomAssessmentService.getMyAssessments(),
      ]);

      setAppointments(apptsRes.status === 'fulfilled' ? apptsRes.value : []);
      setMedicalRecords(recordsRes.status === 'fulfilled' ? recordsRes.value : []);
      setAssessments(assessmentsRes.status === 'fulfilled' ? assessmentsRes.value : []);

      const firstError = [apptsRes, recordsRes, assessmentsRes].find(
        (res) => res.status === 'rejected'
      );
      if (firstError?.reason?.message) {
        setError(firstError.reason.message);
      }
    } catch (err) {
      if (err?.status === 404) {
        setProfileMissing(true);
        setPatientProfile(null);
      } else {
        setError(err?.message || 'Unable to load your patient portal overview.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const upcomingAppointment = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return (
      appointments
        .filter(
          (a) =>
            (a.status === 'CONFIRMED' || a.status === 'PENDING') &&
            a.appointmentDate >= today
        )
        .sort((a, b) =>
          `${a.appointmentDate} ${a.startTime}`.localeCompare(
            `${b.appointmentDate} ${b.startTime}`
          )
        )[0] || null
    );
  }, [appointments]);

  const activeAppointmentCount = useMemo(
    () =>
      appointments.filter((a) => a.status === 'CONFIRMED' || a.status === 'PENDING').length,
    [appointments]
  );

  const latestAssessment = assessments[0] || null;
  const latestRecord = medicalRecords[0] || null;

  if (loading) {
    return <Spinner text="Loading your patient portal..." />;
  }

  return (
    <div className="patient-section-stack">
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user?.firstName || 'Patient'}</h1>
          <p className="dashboard-subtitle">
            {patientProfile
              ? 'Manage your appointments, medical history, profile, and symptom triage.'
              : 'Complete your clinical patient profile to unlock all hospital care services.'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <Badge variant={profileMissing ? 'warning' : 'success'}>
            {profileMissing ? 'ONBOARDING NEEDED' : 'PATIENT ACTIVE'}
          </Badge>
          <Button variant="secondary" size="sm" onClick={loadDashboardData}>
            <RefreshCw size={14} />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="error" title="Could not load all sections" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {profileMissing && (
        <Alert variant="warning" title="Complete Your Patient Profile">
          Your account is active, but your clinical patient profile has not been created yet.
          Complete onboarding first to book appointments, view medical records, and submit symptom
          assessments.{' '}
          <Link to={ROUTES.PATIENT_PROFILE} style={{ fontWeight: 600, textDecoration: 'underline' }}>
            Complete Onboarding Now
          </Link>
        </Alert>
      )}

      <div className="stats-grid">
        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Total Appointments</div>
              <div className="stat-value">{appointments.length}</div>
              <div className="stat-hint">{activeAppointmentCount} pending or confirmed</div>
            </div>
            <CalendarCheck size={22} color="var(--color-primary)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Medical Records</div>
              <div className="stat-value">{medicalRecords.length}</div>
              <div className="stat-hint">
                {latestRecord
                  ? `Latest visit: ${formatDate(latestRecord.visitDate)}`
                  : 'No clinical visits yet'}
              </div>
            </div>
            <FileText size={22} color="var(--color-accent)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Symptom Checks</div>
              <div className="stat-value">{assessments.length}</div>
              <div className="stat-hint">
                {latestAssessment
                  ? `Last urgency: ${latestAssessment.urgencyLevel}`
                  : 'Informational triage tool'}
              </div>
            </div>
            <HeartPulse size={22} color="var(--color-info)" aria-hidden="true" />
          </div>
        </Card>

        <Card>
          <div className="stat-card-content">
            <div>
              <div className="stat-label">Emergency Helpline</div>
              <div className="stat-value">Call 112</div>
              <div className="stat-hint">Pan-India immediate medical emergency</div>
            </div>
            <ShieldAlert size={22} color="var(--color-danger)" aria-hidden="true" />
          </div>
        </Card>
      </div>

      <div className="dashboard-grid-2">
        <Card
          title="Next Upcoming Appointment"
          subtitle="Confirmed or pending scheduled visit"
          headerAction={
            <Link to={ROUTES.PATIENT_APPOINTMENTS}>
              <Button variant="outline" size="sm">
                Manage
              </Button>
            </Link>
          }
        >
          {upcomingAppointment ? (
            <div className="detail-kv-grid">
              <div className="detail-kv-item">
                <span className="detail-kv-label">Physician</span>
                <span className="detail-kv-value">{upcomingAppointment.doctorName}</span>
              </div>
              <div className="detail-kv-item">
                <span className="detail-kv-label">Status</span>
                <div>
                  <Badge variant={STATUS_BADGE_VARIANTS[upcomingAppointment.status] || 'neutral'}>
                    {upcomingAppointment.status}
                  </Badge>
                </div>
              </div>
              <div className="detail-kv-item">
                <span className="detail-kv-label">Date</span>
                <span className="detail-kv-value">
                  {formatDate(upcomingAppointment.appointmentDate)}
                </span>
              </div>
              <div className="detail-kv-item">
                <span className="detail-kv-label">Time</span>
                <span className="detail-kv-value">
                  {formatTime(upcomingAppointment.startTime)} –{' '}
                  {formatTime(upcomingAppointment.endTime)}
                </span>
              </div>
              <div className="detail-kv-item patient-form-full">
                <span className="detail-kv-label">Reason</span>
                <span className="detail-kv-value">{upcomingAppointment.reason}</span>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <h3>No upcoming appointments</h3>
              <p>
                {profileMissing
                  ? 'Complete your patient profile to schedule your first appointment.'
                  : 'Need to see a doctor? Request an appointment slot with our clinical team.'}
              </p>
              <Link to={profileMissing ? ROUTES.PATIENT_PROFILE : ROUTES.PATIENT_APPOINTMENTS}>
                <Button variant="primary" size="sm">
                  {profileMissing ? 'Complete Profile' : 'Book Appointment'}
                </Button>
              </Link>
            </div>
          )}
        </Card>

        <Card title="Recent Clinical & Triage Activity" subtitle="Latest records & assessments">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {latestRecord ? (
              <div className="vital-box">
                <div className="record-item-header" style={{ marginBottom: 'var(--space-1)' }}>
                  <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                    Latest Visit: {latestRecord.diagnosis}
                  </span>
                  <Badge variant="info">{formatDate(latestRecord.visitDate)}</Badge>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  Physician: {latestRecord.doctorName}
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                No medical records recorded yet.
              </div>
            )}

            {latestAssessment ? (
              <div className="vital-box">
                <div className="record-item-header" style={{ marginBottom: 'var(--space-1)' }}>
                  <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                    Triage: {latestAssessment.primarySymptom}
                  </span>
                  <Badge variant={STATUS_BADGE_VARIANTS[latestAssessment.urgencyLevel] || 'neutral'}>
                    {latestAssessment.urgencyLevel}
                  </Badge>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  Suggested Specialty: {latestAssessment.suggestedSpecialty}
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                No symptom assessments submitted yet.
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card title="Quick Actions" subtitle="Navigate to patient care workflows">
        <div className="quick-actions-grid">
          <Link to={ROUTES.PATIENT_APPOINTMENTS} className="quick-action-card">
            <div className="quick-action-title">
              <CalendarCheck size={16} color="var(--color-primary)" />
              <span>Book Appointment</span>
              <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <div className="quick-action-desc">
              Schedule a consultation with an active hospital doctor.
            </div>
          </Link>

          <Link to={ROUTES.PATIENT_MEDICAL_RECORDS} className="quick-action-card">
            <div className="quick-action-title">
              <FileText size={16} color="var(--color-accent)" />
              <span>View Medical Records</span>
              <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <div className="quick-action-desc">
              Review diagnoses, treatment plans, vitals, and prescriptions.
            </div>
          </Link>

          <Link to={ROUTES.PATIENT_SYMPTOM_CHECKER} className="quick-action-card">
            <div className="quick-action-title">
              <HeartPulse size={16} color="var(--color-info)" />
              <span>AI Symptom Checker</span>
              <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <div className="quick-action-desc">
              Run structured red-flag screening and urgency guidance.
            </div>
          </Link>

          <Link to={ROUTES.PATIENT_PROFILE} className="quick-action-card">
            <div className="quick-action-title">
              <UserCheck size={16} color="var(--color-success)" />
              <span>{profileMissing ? 'Complete Onboarding' : 'Manage Profile'}</span>
              <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <div className="quick-action-desc">
              View account info and update contact or emergency details.
            </div>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default PatientDashboard;
