import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileText, Lock } from 'lucide-react';
import { medicalRecordService } from '../../services/medicalRecordService.js';
import { patientService } from '../../services/patientService.js';
import { ROUTES } from '../../utils/constants.js';
import { formatDate, formatDateTime } from '../../utils/formatters.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';
import Button from '../../components/common/Button/Button.jsx';
import Alert from '../../components/common/Alert/Alert.jsx';
import Modal from '../../components/common/Modal/Modal.jsx';
import Spinner from '../../components/common/Spinner/Spinner.jsx';
import './PatientPages.css';

export function PatientMedicalRecordsPage() {
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    setProfileMissing(false);

    try {
      await patientService.getMyProfile();
      const data = await medicalRecordService.getMyMedicalRecords();
      setRecords(data);
    } catch (err) {
      if (err?.status === 404) {
        setProfileMissing(true);
      } else {
        setError(err?.message || 'Unable to load medical records.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleOpenRecord = async (record) => {
    setSelectedRecord(record);
    setDetailLoading(true);
    try {
      const fresh = await medicalRecordService.getMedicalRecordById(record.id);
      if (fresh) setSelectedRecord(fresh);
    } catch {
      // Keep list item payload cleanly if detail fetch fails
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return <Spinner text="Loading your medical records..." />;
  }

  return (
    <div className="patient-section-stack">
      <div className="dashboard-header">
        <div>
          <h1>My Medical Records (EHR)</h1>
          <p className="dashboard-subtitle">
            Longitudinal clinical visit history, diagnoses, vitals, and treatment plans.
          </p>
        </div>
        <Badge variant="info">
          <Lock size={12} /> READ-ONLY EHR
        </Badge>
      </div>

      {error && (
        <Alert variant="error" title="Error Loading Records" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {profileMissing ? (
        <Alert variant="warning" title="Patient Onboarding Required">
          Complete your patient profile to access your Electronic Health Records.{' '}
          <Link to={ROUTES.PATIENT_PROFILE} style={{ fontWeight: 600, textDecoration: 'underline' }}>
            Complete Profile
          </Link>
        </Alert>
      ) : records.length === 0 ? (
        <Card>
          <div className="empty-state">
            <FileText size={32} color="var(--text-muted)" style={{ marginBottom: 'var(--space-2)' }} />
            <h3>No medical records yet</h3>
            <p>
              Clinical visit notes recorded by your treating physicians will appear here once
              documented.
            </p>
          </div>
        </Card>
      ) : (
        <div className="record-list">
          {records.map((record) => (
            <Card key={record.id}>
              <div className="record-item-header">
                <div>
                  <div className="record-item-title">{record.diagnosis}</div>
                  <div className="record-item-meta">
                    Visit Date: {formatDate(record.visitDate)} &bull; {record.doctorName}
                    {record.doctorSpecialization ? ` (${record.doctorSpecialization})` : ''}
                  </div>
                </div>
                {record.diagnosisCode && <Badge variant="info">Code: {record.diagnosisCode}</Badge>}
              </div>

              <div className="detail-kv-grid">
                {record.chiefComplaint && (
                  <div className="detail-kv-item">
                    <span className="detail-kv-label">Chief Complaint</span>
                    <span className="detail-kv-value">{record.chiefComplaint}</span>
                  </div>
                )}
                {record.treatmentPlan && (
                  <div className="detail-kv-item">
                    <span className="detail-kv-label">Treatment Plan</span>
                    <span className="detail-kv-value">{record.treatmentPlan}</span>
                  </div>
                )}
                {record.prescribedMedications && (
                  <div className="detail-kv-item">
                    <span className="detail-kv-label">Prescribed Medications</span>
                    <span className="detail-kv-value">{record.prescribedMedications}</span>
                  </div>
                )}
                {record.followUpDate && (
                  <div className="detail-kv-item">
                    <span className="detail-kv-label">Follow-up Date</span>
                    <span className="detail-kv-value">{formatDate(record.followUpDate)}</span>
                  </div>
                )}
              </div>

              <div className="record-item-actions">
                <Button variant="outline" size="sm" onClick={() => handleOpenRecord(record)}>
                  <Eye size={14} />
                  View Full Clinical Record
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title={`Medical Record #${selectedRecord?.id || ''}`}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setSelectedRecord(null)}>
            Close
          </Button>
        }
      >
        {detailLoading && <Spinner size="sm" text="Loading full clinical record..." />}
        {selectedRecord && (
          <div className="patient-section-stack">
            <div className="detail-kv-grid">
              <div className="detail-kv-item">
                <span className="detail-kv-label">Visit Date</span>
                <span className="detail-kv-value">{formatDate(selectedRecord.visitDate)}</span>
              </div>
              <div className="detail-kv-item">
                <span className="detail-kv-label">Attending Physician</span>
                <span className="detail-kv-value">
                  {selectedRecord.doctorName}
                  {selectedRecord.doctorSpecialization
                    ? ` — ${selectedRecord.doctorSpecialization}`
                    : ''}
                </span>
              </div>
              <div className="detail-kv-item">
                <span className="detail-kv-label">Diagnosis</span>
                <span className="detail-kv-value">
                  {selectedRecord.diagnosis}
                  {selectedRecord.diagnosisCode ? ` (${selectedRecord.diagnosisCode})` : ''}
                </span>
              </div>
              <div className="detail-kv-item">
                <span className="detail-kv-label">Follow-up Date</span>
                <span className="detail-kv-value">{formatDate(selectedRecord.followUpDate)}</span>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>
                Vital Signs
              </h3>
              <div className="vitals-grid">
                <div className="vital-box">
                  <div className="vital-box-label">Blood Pressure</div>
                  <div className="vital-box-value">{selectedRecord.bloodPressure || '—'}</div>
                </div>
                <div className="vital-box">
                  <div className="vital-box-label">Heart Rate</div>
                  <div className="vital-box-value">
                    {selectedRecord.heartRate ? `${selectedRecord.heartRate} bpm` : '—'}
                  </div>
                </div>
                <div className="vital-box">
                  <div className="vital-box-label">Temperature</div>
                  <div className="vital-box-value">
                    {selectedRecord.temperatureCelsius
                      ? `${selectedRecord.temperatureCelsius} °C`
                      : '—'}
                  </div>
                </div>
                <div className="vital-box">
                  <div className="vital-box-label">Weight</div>
                  <div className="vital-box-value">
                    {selectedRecord.weightKg ? `${selectedRecord.weightKg} kg` : '—'}
                  </div>
                </div>
                <div className="vital-box">
                  <div className="vital-box-label">Height</div>
                  <div className="vital-box-value">
                    {selectedRecord.heightCm ? `${selectedRecord.heightCm} cm` : '—'}
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-kv-grid">
              <div className="detail-kv-item patient-form-full">
                <span className="detail-kv-label">Chief Complaint</span>
                <span className="detail-kv-value">{selectedRecord.chiefComplaint || '—'}</span>
              </div>
              <div className="detail-kv-item patient-form-full">
                <span className="detail-kv-label">Treatment Plan</span>
                <span className="detail-kv-value">{selectedRecord.treatmentPlan || '—'}</span>
              </div>
              <div className="detail-kv-item patient-form-full">
                <span className="detail-kv-label">Prescribed Medications</span>
                <span className="detail-kv-value">
                  {selectedRecord.prescribedMedications || 'None recorded'}
                </span>
              </div>
              <div className="detail-kv-item patient-form-full">
                <span className="detail-kv-label">Consultation Notes</span>
                <span className="detail-kv-value">
                  {selectedRecord.consultationNotes || 'No additional notes'}
                </span>
              </div>
              <div className="detail-kv-item">
                <span className="detail-kv-label">Recorded At</span>
                <span className="detail-kv-value">{formatDateTime(selectedRecord.createdAt)}</span>
              </div>
              {selectedRecord.appointmentId && (
                <div className="detail-kv-item">
                  <span className="detail-kv-label">Linked Appointment</span>
                  <span className="detail-kv-value">#{selectedRecord.appointmentId}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default PatientMedicalRecordsPage;
