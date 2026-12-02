import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Eye, HeartPulse, PhoneCall } from 'lucide-react';
import { symptomAssessmentService } from '../../services/symptomAssessmentService.js';
import { patientService } from '../../services/patientService.js';
import { ROUTES } from '../../utils/constants.js';
import { formatDateTime, formatDuration } from '../../utils/formatters.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';
import Button from '../../components/common/Button/Button.jsx';
import Input from '../../components/common/Input/Input.jsx';
import Alert from '../../components/common/Alert/Alert.jsx';
import Modal from '../../components/common/Modal/Modal.jsx';
import Spinner from '../../components/common/Spinner/Spinner.jsx';
import './PatientPages.css';

const DURATION_OPTIONS = [
  { value: 'LESS_THAN_A_DAY', label: 'Less than a day' },
  { value: 'ONE_TO_THREE_DAYS', label: '1 to 3 days' },
  { value: 'FOUR_TO_SEVEN_DAYS', label: '4 to 7 days' },
  { value: 'ONE_TO_TWO_WEEKS', label: '1 to 2 weeks' },
  { value: 'MORE_THAN_TWO_WEEKS', label: 'More than 2 weeks' },
];

const SEVERITY_OPTIONS = [
  { value: 'MILD', label: 'Mild' },
  { value: 'MODERATE', label: 'Moderate' },
  { value: 'SEVERE', label: 'Severe' },
  { value: 'CRITICAL', label: 'Critical' },
];

const QUICK_SYMPTOMS = [
  'Fever',
  'Headache',
  'Cough',
  'Sore throat',
  'Shortness of breath',
  'Chest discomfort',
  'Abdominal pain',
  'Nausea / vomiting',
  'Dizziness',
  'Joint pain',
  'Skin rash',
  'Burning urination',
];

const RED_FLAG_QUESTIONS = [
  {
    key: 'hasCrushingChestPainOrPressure',
    question:
      'Are you experiencing acute crushing chest pain, tightness, or severe pressure radiating to your jaw, neck, back, or left arm?',
  },
  {
    key: 'hasSevereShortnessOfBreath',
    question:
      'Are you experiencing sudden, severe shortness of breath or struggling to breathe at rest?',
  },
  {
    key: 'hasSuddenWeaknessOrNumbnessOrFacialDroopOrSpeechDifficulty',
    question:
      'Are you experiencing sudden facial drooping, sudden weakness or numbness (especially on one side of your body), or sudden difficulty speaking or understanding speech?',
  },
  {
    key: 'hasSevereUncontrolledBleeding',
    question: 'Are you experiencing severe, continuous, uncontrolled bleeding?',
  },
  {
    key: 'hasSuddenLossOfConsciousness',
    question:
      'Did you experience sudden fainting, collapse, loss of consciousness, or are you unable to stay awake?',
  },
];

const URGENCY_BADGE = {
  EMERGENCY: 'danger',
  URGENT: 'warning',
  ROUTINE: 'info',
  SELF_CARE: 'success',
};

const INITIAL_FORM = {
  primarySymptom: '',
  symptomsDescription: '',
  selectedSymptoms: [],
  duration: '',
  severity: '',
  hasCrushingChestPainOrPressure: null,
  hasSevereShortnessOfBreath: null,
  hasSuddenWeaknessOrNumbnessOrFacialDroopOrSpeechDifficulty: null,
  hasSevereUncontrolledBleeding: null,
  hasSuddenLossOfConsciousness: null,
};

function AssessmentResultCard({ assessment }) {
  if (!assessment) return null;
  const isEmergency = assessment.urgencyLevel === 'EMERGENCY';

  return (
    <Card
      title="Clinical Triage Assessment Result"
      subtitle={`Evaluated on ${formatDateTime(assessment.createdAt)}`}
      elevated
      headerAction={
        <Badge variant={URGENCY_BADGE[assessment.urgencyLevel] || 'neutral'}>
          {assessment.urgencyLevel}
        </Badge>
      }
    >
      <div className="patient-section-stack">
        {isEmergency && (
          <div className="triage-emergency-box" role="alert">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
              <PhoneCall size={18} />
              <span>IMMEDIATE EMERGENCY CARE RECOMMENDED — CALL 112</span>
            </div>
            <p style={{ fontSize: 'var(--text-sm)', margin: 0 }}>
              {assessment.recommendedAction}
            </p>
          </div>
        )}

        <div className="detail-kv-grid">
          <div className="detail-kv-item">
            <span className="detail-kv-label">Urgency Level</span>
            <span className="detail-kv-value" style={{ fontWeight: 700 }}>
              {assessment.urgencyLevel}
            </span>
          </div>
          <div className="detail-kv-item">
            <span className="detail-kv-label">Suggested Specialty</span>
            <span className="detail-kv-value">{assessment.suggestedSpecialty}</span>
          </div>
          <div className="detail-kv-item">
            <span className="detail-kv-label">Reported Primary Symptom</span>
            <span className="detail-kv-value">{assessment.primarySymptom}</span>
          </div>
          <div className="detail-kv-item">
            <span className="detail-kv-label">Duration / Severity</span>
            <span className="detail-kv-value">
              {formatDuration(assessment.duration)} &bull; {assessment.severity}
            </span>
          </div>
        </div>

        <div className="detail-kv-grid">
          <div className="detail-kv-item patient-form-full">
            <span className="detail-kv-label">Triage Summary</span>
            <span className="detail-kv-value">{assessment.triageSummary}</span>
          </div>
          <div className="detail-kv-item patient-form-full">
            <span className="detail-kv-label">Safety Guidance</span>
            <span className="detail-kv-value">{assessment.safetyGuidance}</span>
          </div>
          <div className="detail-kv-item patient-form-full">
            <span className="detail-kv-label">Recommended Next Steps</span>
            <span className="detail-kv-value">{assessment.recommendedAction}</span>
          </div>
        </div>

        <div className="clinical-disclaimer-box">
          <strong>Clinical Safety Disclaimer:</strong> {assessment.clinicalSafetyDisclaimer}
        </div>
      </div>
    </Card>
  );
}

export function PatientSymptomCheckerPage() {
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [history, setHistory] = useState([]);
  const [latestResult, setLatestResult] = useState(null);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setServerError('');
    setProfileMissing(false);
    try {
      await patientService.getMyProfile();
      const list = await symptomAssessmentService.getMyAssessments();
      setHistory(list);
    } catch (err) {
      if (err?.status === 404) {
        setProfileMissing(true);
      } else {
        setServerError(err?.message || 'Unable to load symptom assessment history.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const toggleSymptomChip = (symptom) => {
    setFormData((prev) => {
      const exists = prev.selectedSymptoms.includes(symptom);
      return {
        ...prev,
        selectedSymptoms: exists
          ? prev.selectedSymptoms.filter((s) => s !== symptom)
          : [...prev.selectedSymptoms, symptom],
      };
    });
  };

  const setRedFlagAnswer = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.primarySymptom.trim()) {
      errors.primarySymptom = 'Primary symptom is required.';
    } else if (formData.primarySymptom.trim().length > 200) {
      errors.primarySymptom = 'Primary symptom must not exceed 200 characters.';
    }

    if (!formData.symptomsDescription.trim()) {
      errors.symptomsDescription = 'Symptom description is required.';
    } else if (formData.symptomsDescription.trim().length > 2000) {
      errors.symptomsDescription = 'Symptoms description must not exceed 2000 characters.';
    }

    if (!formData.duration) {
      errors.duration = 'Please select symptom duration.';
    }
    if (!formData.severity) {
      errors.severity = 'Please select symptom severity.';
    }

    RED_FLAG_QUESTIONS.forEach((q) => {
      if (formData[q.key] === null) {
        errors[q.key] = 'Please select Yes or No.';
      }
    });

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setServerError(
        'Please complete all required symptom fields and explicitly answer every Yes/No red-flag question.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await symptomAssessmentService.createAssessment(formData);
      setLatestResult(created);
      setFormData(INITIAL_FORM);
      setFieldErrors({});
      const updatedList = await symptomAssessmentService.getMyAssessments();
      setHistory(updatedList);
    } catch (err) {
      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((d) => {
          if (d.field) mapped[d.field] = d.message;
        });
        setFieldErrors(mapped);
      }
      setServerError(err?.message || 'Unable to submit symptom assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Spinner text="Loading Symptom Checker..." />;
  }

  return (
    <div className="patient-section-stack">
      <div className="dashboard-header">
        <div>
          <h1>Symptom Triage Checker</h1>
          <p className="dashboard-subtitle">
            Informational symptom screening and hospital care-navigation guidance.
          </p>
        </div>
        <Badge variant="info">
          <HeartPulse size={12} /> NON-DIAGNOSTIC TRIAGE
        </Badge>
      </div>

      <Alert variant="warning" title="Emergency & Clinical Safety Notice">
        This tool provides triage guidance only — it does <strong>not</strong> diagnose diseases or
        recommend medications. If you are experiencing a life-threatening emergency, call{' '}
        <strong>112</strong> or go to the nearest emergency room immediately.
      </Alert>

      {profileMissing ? (
        <Alert variant="warning" title="Patient Onboarding Required">
          Complete your clinical patient profile before running a symptom assessment.{' '}
          <Link to={ROUTES.PATIENT_PROFILE} style={{ fontWeight: 600, textDecoration: 'underline' }}>
            Complete Profile
          </Link>
        </Alert>
      ) : (
        <>
          {latestResult && <AssessmentResultCard assessment={latestResult} />}

          <Card
            title="New Symptom Assessment"
            subtitle="All fields and red-flag screening questions are required"
          >
            {serverError && (
              <Alert variant="error" title="Check Required Fields" onClose={() => setServerError('')}>
                {serverError}
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <Input
                label="Primary Symptom"
                name="primarySymptom"
                value={formData.primarySymptom}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, primarySymptom: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, primarySymptom: '' }));
                }}
                placeholder="e.g., Persistent headache, sore throat, fever"
                error={fieldErrors.primarySymptom}
                required
              />

              <div className="form-field">
                <label htmlFor="symptoms-description" className="form-label">
                  Describe Your Symptoms<span className="form-required">*</span>
                </label>
                <textarea
                  id="symptoms-description"
                  value={formData.symptomsDescription}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, symptomsDescription: e.target.value }));
                    setFieldErrors((prev) => ({ ...prev, symptomsDescription: '' }));
                  }}
                  placeholder="Describe how your symptoms started, how they feel, and any changes..."
                  maxLength={2000}
                  className={`form-textarea ${
                    fieldErrors.symptomsDescription ? 'input-error' : ''
                  }`}
                  required
                />
                {fieldErrors.symptomsDescription && (
                  <span className="input-error-text" role="alert">
                    {fieldErrors.symptomsDescription}
                  </span>
                )}
              </div>

              <div className="form-field">
                <span className="form-label">Additional Symptoms (Optional)</span>
                <div className="symptom-chips">
                  {QUICK_SYMPTOMS.map((symptom) => {
                    const selected = formData.selectedSymptoms.includes(symptom);
                    return (
                      <button
                        key={symptom}
                        type="button"
                        onClick={() => toggleSymptomChip(symptom)}
                        aria-pressed={selected}
                        className={`symptom-chip ${selected ? 'selected' : ''}`}
                      >
                        {symptom}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="patient-form-grid">
                <div className="form-field">
                  <label htmlFor="symptom-duration" className="form-label">
                    Duration<span className="form-required">*</span>
                  </label>
                  <select
                    id="symptom-duration"
                    value={formData.duration}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, duration: e.target.value }));
                      setFieldErrors((prev) => ({ ...prev, duration: '' }));
                    }}
                    className={`form-select ${fieldErrors.duration ? 'input-error' : ''}`}
                    required
                  >
                    <option value="">Select duration...</option>
                    {DURATION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.duration && (
                    <span className="input-error-text" role="alert">
                      {fieldErrors.duration}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="symptom-severity" className="form-label">
                    Severity<span className="form-required">*</span>
                  </label>
                  <select
                    id="symptom-severity"
                    value={formData.severity}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, severity: e.target.value }));
                      setFieldErrors((prev) => ({ ...prev, severity: '' }));
                    }}
                    className={`form-select ${fieldErrors.severity ? 'input-error' : ''}`}
                    required
                  >
                    <option value="">Select severity...</option>
                    {SEVERITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.severity && (
                    <span className="input-error-text" role="alert">
                      {fieldErrors.severity}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-field" style={{ marginTop: 'var(--space-4)' }}>
                <span className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertTriangle size={16} color="var(--color-danger)" />
                  Emergency Red-Flag Screening Checklist<span className="form-required">*</span>
                </span>
                <p className="input-helper-text" style={{ marginBottom: 'var(--space-2)' }}>
                  Every question requires an explicit Yes or No response. A negative answer does not
                  rule out a medical emergency.
                </p>

                <div className="redflag-list">
                  {RED_FLAG_QUESTIONS.map((item) => {
                    const currentVal = formData[item.key];
                    const hasError = Boolean(fieldErrors[item.key]);
                    return (
                      <div
                        key={item.key}
                        className={`redflag-item ${hasError ? 'unanswered-error' : ''}`}
                      >
                        <div className="redflag-question">{item.question}</div>
                        <div className="redflag-options" role="group" aria-label={item.question}>
                          <button
                            type="button"
                            className={`radio-pill ${currentVal === true ? 'active-yes' : ''}`}
                            aria-pressed={currentVal === true}
                            onClick={() => setRedFlagAnswer(item.key, true)}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            className={`radio-pill ${currentVal === false ? 'active-no' : ''}`}
                            aria-pressed={currentVal === false}
                            onClick={() => setRedFlagAnswer(item.key, false)}
                          >
                            No
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-4)' }}>
                <Button type="submit" variant="primary" size="lg" loading={submitting}>
                  Evaluate Symptoms
                </Button>
              </div>
            </form>
          </Card>

          <Card
            title="Past Symptom Assessments"
            subtitle="Immutable history of previous triage evaluations"
          >
            {history.length === 0 ? (
              <div className="empty-state">
                <h3>No previous assessments</h3>
                <p>Your completed symptom triage evaluations will appear here for reference.</p>
              </div>
            ) : (
              <div className="record-list">
                {history.map((item) => (
                  <div key={item.id} className="vital-box">
                    <div className="record-item-header">
                      <div>
                        <div className="record-item-title">{item.primarySymptom}</div>
                        <div className="record-item-meta">
                          {formatDateTime(item.createdAt)} &bull; {item.suggestedSpecialty}
                        </div>
                      </div>
                      <Badge variant={URGENCY_BADGE[item.urgencyLevel] || 'neutral'}>
                        {item.urgencyLevel}
                      </Badge>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      {item.triageSummary}
                    </p>
                    <div className="record-item-actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedHistoryItem(item)}
                      >
                        <Eye size={14} />
                        View Full Guidance
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      <Modal
        isOpen={Boolean(selectedHistoryItem)}
        onClose={() => setSelectedHistoryItem(null)}
        title={`Assessment #${selectedHistoryItem?.id || ''}`}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setSelectedHistoryItem(null)}>
            Close
          </Button>
        }
      >
        {selectedHistoryItem && <AssessmentResultCard assessment={selectedHistoryItem} />}
      </Modal>
    </div>
  );
}

export default PatientSymptomCheckerPage;
