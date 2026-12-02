import { useCallback, useEffect, useState } from 'react';
import { Save, UserPlus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { patientService } from '../../services/patientService.js';
import { formatDateTime } from '../../utils/formatters.js';
import Card from '../../components/common/Card/Card.jsx';
import Input from '../../components/common/Input/Input.jsx';
import Button from '../../components/common/Button/Button.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';
import Alert from '../../components/common/Alert/Alert.jsx';
import Spinner from '../../components/common/Spinner/Spinner.jsx';
import './PatientPages.css';

const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

const BLOOD_GROUP_OPTIONS = [
  { value: '', label: 'Select blood group (optional)' },
  { value: 'A_POSITIVE', label: 'A+' },
  { value: 'A_NEGATIVE', label: 'A-' },
  { value: 'B_POSITIVE', label: 'B+' },
  { value: 'B_NEGATIVE', label: 'B-' },
  { value: 'AB_POSITIVE', label: 'AB+' },
  { value: 'AB_NEGATIVE', label: 'AB-' },
  { value: 'O_POSITIVE', label: 'O+' },
  { value: 'O_NEGATIVE', label: 'O-' },
];

const INITIAL_FORM = {
  dateOfBirth: '',
  gender: '',
  bloodGroup: '',
  phoneNumber: '',
  address: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
};

export function PatientProfilePage() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [isOnboardingMode, setIsOnboardingMode] = useState(false);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const populateForm = useCallback(
    (patientData) => {
      setFormData({
        dateOfBirth: patientData.dateOfBirth || '',
        gender: patientData.gender || '',
        bloodGroup: patientData.bloodGroup || '',
        phoneNumber: patientData.phoneNumber || user?.phone || '',
        address: patientData.address || '',
        emergencyContactName: patientData.emergencyContactName || '',
        emergencyContactPhone: patientData.emergencyContactPhone || '',
      });
    },
    [user?.phone]
  );

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await patientService.getMyProfile();
      setProfile(data);
      setIsOnboardingMode(false);
      populateForm(data);
    } catch (err) {
      if (err?.status === 404) {
        setProfile(null);
        setIsOnboardingMode(true);
        setFormData((prev) => ({
          ...INITIAL_FORM,
          phoneNumber: prev.phoneNumber || user?.phone || '',
        }));
      } else {
        setErrorMessage(err?.message || 'Unable to load patient profile.');
      }
    } finally {
      setLoading(false);
    }
  }, [populateForm, user?.phone]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (errorMessage) setErrorMessage('');
    if (successMessage) setSuccessMessage('');
  };

  const validate = () => {
    const errors = {};
    const today = new Date().toISOString().slice(0, 10);

    if (!formData.dateOfBirth) {
      errors.dateOfBirth = 'Date of birth is required.';
    } else if (formData.dateOfBirth >= today) {
      errors.dateOfBirth = 'Date of birth must be in the past.';
    }

    if (!formData.gender) {
      errors.gender = 'Gender is required.';
    }

    if (!formData.phoneNumber.trim()) {
      errors.phoneNumber = 'Phone number is required.';
    } else if (formData.phoneNumber.trim().length > 20) {
      errors.phoneNumber = 'Phone number must not exceed 20 characters.';
    }

    if (!formData.address.trim()) {
      errors.address = 'Address is required.';
    } else if (formData.address.trim().length > 255) {
      errors.address = 'Address must not exceed 255 characters.';
    }

    if (!formData.emergencyContactName.trim()) {
      errors.emergencyContactName = 'Emergency contact name is required.';
    } else if (formData.emergencyContactName.trim().length > 100) {
      errors.emergencyContactName = 'Emergency contact name must not exceed 100 characters.';
    }

    if (!formData.emergencyContactPhone.trim()) {
      errors.emergencyContactPhone = 'Emergency contact phone is required.';
    } else if (formData.emergencyContactPhone.trim().length > 20) {
      errors.emergencyContactPhone = 'Emergency contact phone must not exceed 20 characters.';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      let savedProfile;
      if (isOnboardingMode) {
        savedProfile = await patientService.createMyProfile(formData);
        setSuccessMessage(
          'Your patient profile has been created! You can now book appointments, view medical records, and use the symptom checker.'
        );
      } else {
        savedProfile = await patientService.updateProfile(profile.id, formData);
        setSuccessMessage('Patient profile updated successfully.');
      }
      setProfile(savedProfile);
      setIsOnboardingMode(false);
      populateForm(savedProfile);
    } catch (err) {
      if (err?.status === 409 && isOnboardingMode) {
        await fetchProfile();
        setSuccessMessage('Your patient profile already exists and has been loaded.');
        return;
      }

      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((detail) => {
          if (detail.field) {
            mapped[detail.field] = detail.message;
          }
        });
        setFieldErrors(mapped);
      }
      setErrorMessage(err?.message || 'Unable to save patient profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Spinner text="Loading patient profile..." />;
  }

  return (
    <div className="patient-section-stack">
      <div className="dashboard-header">
        <div>
          <h1>{isOnboardingMode ? 'Complete Patient Onboarding' : 'My Patient Profile'}</h1>
          <p className="dashboard-subtitle">
            {isOnboardingMode
              ? 'Submit your clinical intake details to activate patient services.'
              : 'Review account metadata and maintain your clinical contact information.'}
          </p>
        </div>
        <Badge variant={isOnboardingMode ? 'warning' : 'success'}>
          {isOnboardingMode ? 'PROFILE SETUP REQUIRED' : `PATIENT #${profile?.id}`}
        </Badge>
      </div>

      {isOnboardingMode && (
        <Alert variant="info" title="Patient Self-Onboarding">
          Your user account is registered. Please submit your demographic and emergency contact
          information below to create your clinical patient profile.
        </Alert>
      )}

      {successMessage && (
        <Alert variant="success" title="Saved" onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="error" title="Error" onClose={() => setErrorMessage('')}>
          {errorMessage}
        </Alert>
      )}

      <Card
        title="Account Identity (Read-Only)"
        subtitle="Managed via your authenticated hospital user account"
      >
        <div className="detail-kv-grid">
          <div className="detail-kv-item">
            <span className="detail-kv-label">Full Name</span>
            <span className="detail-kv-value">
              {profile
                ? `${profile.firstName} ${profile.lastName}`
                : `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || '—'}
            </span>
          </div>
          <div className="detail-kv-item">
            <span className="detail-kv-label">Email Address</span>
            <span className="detail-kv-value">{profile?.email || user?.email || '—'}</span>
          </div>
          <div className="detail-kv-item">
            <span className="detail-kv-label">Account Role</span>
            <span className="detail-kv-value">{user?.role || 'PATIENT'}</span>
          </div>
          {profile?.updatedAt && (
            <div className="detail-kv-item">
              <span className="detail-kv-label">Last Profile Update</span>
              <span className="detail-kv-value">{formatDateTime(profile.updatedAt)}</span>
            </div>
          )}
        </div>
      </Card>

      <Card
        title={isOnboardingMode ? 'Create Clinical Profile' : 'Clinical & Contact Details'}
        subtitle={
          isOnboardingMode
            ? 'All fields marked with * are required'
            : 'Update your demographic, contact, and emergency contact details'
        }
      >
        <form onSubmit={handleSubmit} noValidate>
          <div className="patient-form-grid">
            <Input
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleChange}
              error={fieldErrors.dateOfBirth}
              required
            />

            <div className="form-field">
              <label htmlFor="patient-gender" className="form-label">
                Gender<span className="form-required">*</span>
              </label>
              <select
                id="patient-gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`form-select ${fieldErrors.gender ? 'input-error' : ''}`}
                required
              >
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {fieldErrors.gender && (
                <span className="input-error-text" role="alert">
                  {fieldErrors.gender}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="patient-blood-group" className="form-label">
                Blood Group
              </label>
              <select
                id="patient-blood-group"
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="form-select"
              >
                {BLOOD_GROUP_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Contact Phone Number"
              name="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              error={fieldErrors.phoneNumber}
              required
            />

            <div className="patient-form-full">
              <Input
                label="Residential Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Street, City, State, PIN Code"
                error={fieldErrors.address}
                required
              />
            </div>

            <Input
              label="Emergency Contact Name"
              name="emergencyContactName"
              value={formData.emergencyContactName}
              onChange={handleChange}
              placeholder="Full name of emergency contact"
              error={fieldErrors.emergencyContactName}
              required
            />

            <Input
              label="Emergency Contact Phone"
              name="emergencyContactPhone"
              type="tel"
              value={formData.emergencyContactPhone}
              onChange={handleChange}
              placeholder="+91 98765 43211"
              error={fieldErrors.emergencyContactPhone}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
            <Button type="submit" variant="primary" loading={submitting}>
              {isOnboardingMode ? <UserPlus size={16} /> : <Save size={16} />}
              {isOnboardingMode ? 'Complete Onboarding' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default PatientProfilePage;
