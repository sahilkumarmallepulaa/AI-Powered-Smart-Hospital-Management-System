import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Eye, Pencil, XCircle } from 'lucide-react';
import { appointmentService } from '../../services/appointmentService.js';
import { doctorService } from '../../services/doctorService.js';
import { patientService } from '../../services/patientService.js';
import { ROUTES } from '../../utils/constants.js';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
} from '../../utils/formatters.js';
import Card from '../../components/common/Card/Card.jsx';
import Badge from '../../components/common/Badge/Badge.jsx';
import Button from '../../components/common/Button/Button.jsx';
import Input from '../../components/common/Input/Input.jsx';
import Alert from '../../components/common/Alert/Alert.jsx';
import Modal from '../../components/common/Modal/Modal.jsx';
import Spinner from '../../components/common/Spinner/Spinner.jsx';
import './PatientPages.css';

const STATUS_BADGE = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  COMPLETED: 'info',
  CANCELLED: 'neutral',
  REJECTED: 'danger',
};

const FILTER_OPTIONS = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED'];

const EMPTY_BOOKING_FORM = {
  doctorId: '',
  appointmentDate: '',
  startTime: '',
  endTime: '',
  reason: '',
};

function toTimeInputValue(timeStr) {
  if (!timeStr) return '';
  return String(timeStr).slice(0, 5);
}

export function PatientAppointmentsPage() {
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pageError, setPageError] = useState('');
  const [pageSuccess, setPageSuccess] = useState('');

  // Booking Modal State
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState(EMPTY_BOOKING_FORM);
  const [bookingErrors, setBookingErrors] = useState({});
  const [bookingServerError, setBookingServerError] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Detail Modal State
  const [detailAppointment, setDetailAppointment] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Reschedule Modal State (PENDING only)
  const [editingAppt, setEditingAppt] = useState(null);
  const [editForm, setEditForm] = useState({
    appointmentDate: '',
    startTime: '',
    endTime: '',
    reason: '',
    notes: '',
  });
  const [editErrors, setEditErrors] = useState({});
  const [editServerError, setEditServerError] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Cancel Confirmation State
  const [cancellingAppt, setCancellingAppt] = useState(null);
  const [cancelSubmitting, setCancelSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError('');
    setProfileMissing(false);

    try {
      await patientService.getMyProfile();
      const [apptsData, doctorsData] = await Promise.all([
        appointmentService.getMyAppointments(),
        doctorService.getActiveDoctors(),
      ]);
      setAppointments(apptsData);
      setDoctors(doctorsData);
    } catch (err) {
      if (err?.status === 404) {
        setProfileMissing(true);
      } else {
        setPageError(err?.message || 'Unable to load appointments.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredAppointments = useMemo(() => {
    const sorted = [...appointments].sort((a, b) =>
      `${b.appointmentDate} ${b.startTime}`.localeCompare(`${a.appointmentDate} ${a.startTime}`)
    );
    if (statusFilter === 'ALL') return sorted;
    return sorted.filter((a) => a.status === statusFilter);
  }, [appointments, statusFilter]);

  const validateSlotForm = (form, requireDoctor = false) => {
    const errors = {};
    const today = new Date().toISOString().slice(0, 10);

    if (requireDoctor && !form.doctorId) {
      errors.doctorId = 'Please select an active doctor.';
    }
    if (!form.appointmentDate) {
      errors.appointmentDate = 'Appointment date is required.';
    } else if (form.appointmentDate < today) {
      errors.appointmentDate = 'Appointment date cannot be in the past.';
    }
    if (!form.startTime) {
      errors.startTime = 'Start time is required.';
    }
    if (!form.endTime) {
      errors.endTime = 'End time is required.';
    }
    if (form.startTime && form.endTime && form.startTime >= form.endTime) {
      errors.endTime = 'End time must be after start time.';
    }
    if (!form.reason || !form.reason.trim()) {
      errors.reason = 'Reason for visit is required.';
    } else if (form.reason.trim().length > 500) {
      errors.reason = 'Reason must not exceed 500 characters.';
    }
    return errors;
  };

  const handleOpenBooking = () => {
    setBookingForm(EMPTY_BOOKING_FORM);
    setBookingErrors({});
    setBookingServerError('');
    setBookingOpen(true);
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    setBookingServerError('');
    const errors = validateSlotForm(bookingForm, true);
    if (Object.keys(errors).length > 0) {
      setBookingErrors(errors);
      return;
    }

    setBookingSubmitting(true);
    try {
      await appointmentService.createAppointment(bookingForm);
      setBookingOpen(false);
      setPageSuccess('Appointment requested successfully (status: PENDING).');
      await loadData();
    } catch (err) {
      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((d) => {
          if (d.field) mapped[d.field] = d.message;
        });
        setBookingErrors(mapped);
      }
      setBookingServerError(err?.message || 'Unable to book appointment.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleViewDetail = async (appt) => {
    setDetailAppointment(appt);
    setDetailLoading(true);
    try {
      const fresh = await appointmentService.getAppointmentById(appt.id);
      if (fresh) setDetailAppointment(fresh);
    } catch {
      // Keep list summary fallback if refresh fails cleanly
    } finally {
      setDetailLoading(false);
    }
  };

  const handleOpenEdit = (appt) => {
    setEditingAppt(appt);
    setEditForm({
      appointmentDate: appt.appointmentDate || '',
      startTime: toTimeInputValue(appt.startTime),
      endTime: toTimeInputValue(appt.endTime),
      reason: appt.reason || '',
      notes: appt.notes || '',
    });
    setEditErrors({});
    setEditServerError('');
  };

  const handleUpdateAppointment = async (e) => {
    e.preventDefault();
    setEditServerError('');
    const errors = validateSlotForm(editForm, false);
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    setEditSubmitting(true);
    try {
      await appointmentService.updateAppointment(editingAppt.id, editForm);
      setEditingAppt(null);
      setPageSuccess('Appointment updated successfully.');
      await loadData();
    } catch (err) {
      setEditServerError(err?.message || 'Unable to update appointment.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingAppt) return;
    setCancelSubmitting(true);
    setPageError('');
    try {
      await appointmentService.cancelAppointment(cancellingAppt.id);
      setCancellingAppt(null);
      setPageSuccess('Appointment cancelled successfully.');
      await loadData();
    } catch (err) {
      setCancellingAppt(null);
      setPageError(err?.message || 'Unable to cancel appointment.');
    } finally {
      setCancelSubmitting(false);
    }
  };

  if (loading) {
    return <Spinner text="Loading appointments..." />;
  }

  return (
    <div className="patient-section-stack">
      <div className="dashboard-header">
        <div>
          <h1>My Appointments</h1>
          <p className="dashboard-subtitle">
            Schedule consultations, inspect visit status, and manage pending requests.
          </p>
        </div>
        {!profileMissing && (
          <Button variant="primary" onClick={handleOpenBooking}>
            <CalendarPlus size={16} />
            Book Appointment
          </Button>
        )}
      </div>

      {pageSuccess && (
        <Alert variant="success" title="Updated" onClose={() => setPageSuccess('')}>
          {pageSuccess}
        </Alert>
      )}

      {pageError && (
        <Alert variant="error" title="Error" onClose={() => setPageError('')}>
          {pageError}
        </Alert>
      )}

      {profileMissing ? (
        <Alert variant="warning" title="Patient Onboarding Required">
          Please complete your patient profile before booking or viewing appointments.{' '}
          <Link to={ROUTES.PATIENT_PROFILE} style={{ fontWeight: 600, textDecoration: 'underline' }}>
            Complete Profile
          </Link>
        </Alert>
      ) : (
        <>
          <div className="filter-tabs" role="tablist" aria-label="Filter appointments by status">
            {FILTER_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          {filteredAppointments.length === 0 ? (
            <Card>
              <div className="empty-state">
                <h3>No {statusFilter !== 'ALL' ? statusFilter.toLowerCase() : ''} appointments</h3>
                <p>
                  {statusFilter === 'ALL'
                    ? 'You have not booked any appointments yet.'
                    : 'No appointments match this status filter.'}
                </p>
                {statusFilter === 'ALL' && (
                  <Button variant="primary" size="sm" onClick={handleOpenBooking}>
                    Book Your First Appointment
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <div className="record-list">
              {filteredAppointments.map((appt) => (
                <Card key={appt.id}>
                  <div className="record-item-header">
                    <div>
                      <div className="record-item-title">{appt.doctorName}</div>
                      <div className="record-item-meta">
                        {formatDate(appt.appointmentDate)} &bull; {formatTime(appt.startTime)} –{' '}
                        {formatTime(appt.endTime)}
                      </div>
                    </div>
                    <Badge variant={STATUS_BADGE[appt.status] || 'neutral'}>{appt.status}</Badge>
                  </div>

                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    <strong>Reason:</strong> {appt.reason}
                  </p>

                  <div className="record-item-actions">
                    <Button variant="secondary" size="sm" onClick={() => handleViewDetail(appt)}>
                      <Eye size={14} />
                      View Details
                    </Button>

                    {appt.status === 'PENDING' && (
                      <Button variant="outline" size="sm" onClick={() => handleOpenEdit(appt)}>
                        <Pencil size={14} />
                        Reschedule
                      </Button>
                    )}

                    {(appt.status === 'PENDING' || appt.status === 'CONFIRMED') && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setCancellingAppt(appt)}
                      >
                        <XCircle size={14} />
                        Cancel
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Book Appointment Modal */}
      <Modal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        title="Book New Appointment"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBookingOpen(false)}>
              Close
            </Button>
            <Button
              type="submit"
              form="book-appointment-form"
              variant="primary"
              loading={bookingSubmitting}
            >
              Submit Booking
            </Button>
          </>
        }
      >
        <Alert variant="info" title="Slot Availability Check">
          Select your preferred date and time range. Doctor and patient scheduling overlaps are
          validated directly by the hospital server upon submission.
        </Alert>

        {bookingServerError && (
          <Alert variant="error" title="Booking Could Not Be Completed">
            {bookingServerError}
          </Alert>
        )}

        <form id="book-appointment-form" onSubmit={handleCreateAppointment} noValidate>
          <div className="form-field">
            <label htmlFor="booking-doctor" className="form-label">
              Select Active Doctor<span className="form-required">*</span>
            </label>
            <select
              id="booking-doctor"
              value={bookingForm.doctorId}
              onChange={(e) => {
                setBookingForm((prev) => ({ ...prev, doctorId: e.target.value }));
                setBookingErrors((prev) => ({ ...prev, doctorId: '' }));
              }}
              className={`form-select ${bookingErrors.doctorId ? 'input-error' : ''}`}
              required
            >
              <option value="">Choose a doctor...</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  Dr. {doc.firstName} {doc.lastName} — {doc.specialization} (
                  {formatCurrency(doc.consultationFee)})
                </option>
              ))}
            </select>
            {bookingErrors.doctorId && (
              <span className="input-error-text" role="alert">
                {bookingErrors.doctorId}
              </span>
            )}
          </div>

          <div className="patient-form-grid">
            <div className="patient-form-full">
              <Input
                label="Appointment Date"
                name="appointmentDate"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={bookingForm.appointmentDate}
                onChange={(e) => {
                  setBookingForm((prev) => ({ ...prev, appointmentDate: e.target.value }));
                  setBookingErrors((prev) => ({ ...prev, appointmentDate: '' }));
                }}
                error={bookingErrors.appointmentDate}
                required
              />
            </div>

            <Input
              label="Start Time"
              name="startTime"
              type="time"
              value={bookingForm.startTime}
              onChange={(e) => {
                setBookingForm((prev) => ({ ...prev, startTime: e.target.value }));
                setBookingErrors((prev) => ({ ...prev, startTime: '' }));
              }}
              error={bookingErrors.startTime}
              required
            />

            <Input
              label="End Time"
              name="endTime"
              type="time"
              value={bookingForm.endTime}
              onChange={(e) => {
                setBookingForm((prev) => ({ ...prev, endTime: e.target.value }));
                setBookingErrors((prev) => ({ ...prev, endTime: '' }));
              }}
              error={bookingErrors.endTime}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="booking-reason" className="form-label">
              Reason for Consultation<span className="form-required">*</span>
            </label>
            <textarea
              id="booking-reason"
              value={bookingForm.reason}
              onChange={(e) => {
                setBookingForm((prev) => ({ ...prev, reason: e.target.value }));
                setBookingErrors((prev) => ({ ...prev, reason: '' }));
              }}
              placeholder="Briefly describe the purpose of your visit..."
              maxLength={500}
              className={`form-textarea ${bookingErrors.reason ? 'input-error' : ''}`}
              required
            />
            {bookingErrors.reason && (
              <span className="input-error-text" role="alert">
                {bookingErrors.reason}
              </span>
            )}
          </div>
        </form>
      </Modal>

      {/* Appointment Detail Modal */}
      <Modal
        isOpen={Boolean(detailAppointment)}
        onClose={() => setDetailAppointment(null)}
        title={`Appointment #${detailAppointment?.id || ''}`}
        footer={
          <Button variant="secondary" onClick={() => setDetailAppointment(null)}>
            Close
          </Button>
        }
      >
        {detailLoading && <Spinner size="sm" text="Refreshing details..." />}
        {detailAppointment && (
          <div className="detail-kv-grid">
            <div className="detail-kv-item">
              <span className="detail-kv-label">Physician</span>
              <span className="detail-kv-value">{detailAppointment.doctorName}</span>
            </div>
            <div className="detail-kv-item">
              <span className="detail-kv-label">Status</span>
              <div>
                <Badge variant={STATUS_BADGE[detailAppointment.status] || 'neutral'}>
                  {detailAppointment.status}
                </Badge>
              </div>
            </div>
            <div className="detail-kv-item">
              <span className="detail-kv-label">Date</span>
              <span className="detail-kv-value">
                {formatDate(detailAppointment.appointmentDate)}
              </span>
            </div>
            <div className="detail-kv-item">
              <span className="detail-kv-label">Time Slot</span>
              <span className="detail-kv-value">
                {formatTime(detailAppointment.startTime)} – {formatTime(detailAppointment.endTime)}
              </span>
            </div>
            <div className="detail-kv-item patient-form-full">
              <span className="detail-kv-label">Reason</span>
              <span className="detail-kv-value">{detailAppointment.reason}</span>
            </div>
            {detailAppointment.notes && (
              <div className="detail-kv-item patient-form-full">
                <span className="detail-kv-label">Notes</span>
                <span className="detail-kv-value">{detailAppointment.notes}</span>
              </div>
            )}
            <div className="detail-kv-item">
              <span className="detail-kv-label">Created</span>
              <span className="detail-kv-value">
                {formatDateTime(detailAppointment.createdAt)}
              </span>
            </div>
            <div className="detail-kv-item">
              <span className="detail-kv-label">Last Updated</span>
              <span className="detail-kv-value">
                {formatDateTime(detailAppointment.updatedAt)}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Reschedule PENDING Appointment Modal */}
      <Modal
        isOpen={Boolean(editingAppt)}
        onClose={() => setEditingAppt(null)}
        title={`Reschedule Appointment #${editingAppt?.id || ''}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingAppt(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="edit-appointment-form"
              variant="primary"
              loading={editSubmitting}
            >
              Save Changes
            </Button>
          </>
        }
      >
        {editServerError && (
          <Alert variant="error" title="Update Failed">
            {editServerError}
          </Alert>
        )}

        <form id="edit-appointment-form" onSubmit={handleUpdateAppointment} noValidate>
          <div className="patient-form-grid">
            <div className="patient-form-full">
              <Input
                label="Appointment Date"
                name="appointmentDate"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={editForm.appointmentDate}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, appointmentDate: e.target.value }))
                }
                error={editErrors.appointmentDate}
                required
              />
            </div>
            <Input
              label="Start Time"
              name="startTime"
              type="time"
              value={editForm.startTime}
              onChange={(e) => setEditForm((prev) => ({ ...prev, startTime: e.target.value }))}
              error={editErrors.startTime}
              required
            />
            <Input
              label="End Time"
              name="endTime"
              type="time"
              value={editForm.endTime}
              onChange={(e) => setEditForm((prev) => ({ ...prev, endTime: e.target.value }))}
              error={editErrors.endTime}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="edit-reason" className="form-label">
              Reason<span className="form-required">*</span>
            </label>
            <textarea
              id="edit-reason"
              value={editForm.reason}
              onChange={(e) => setEditForm((prev) => ({ ...prev, reason: e.target.value }))}
              maxLength={500}
              className={`form-textarea ${editErrors.reason ? 'input-error' : ''}`}
              required
            />
            {editErrors.reason && (
              <span className="input-error-text" role="alert">
                {editErrors.reason}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="edit-notes" className="form-label">
              Additional Notes (Optional)
            </label>
            <textarea
              id="edit-notes"
              value={editForm.notes}
              onChange={(e) => setEditForm((prev) => ({ ...prev, notes: e.target.value }))}
              maxLength={1000}
              className="form-textarea"
            />
          </div>
        </form>
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancellingAppt)}
        onClose={() => setCancellingAppt(null)}
        title="Confirm Appointment Cancellation"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancellingAppt(null)}>
              Keep Appointment
            </Button>
            <Button
              variant="danger"
              loading={cancelSubmitting}
              onClick={handleConfirmCancel}
            >
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          Are you sure you want to cancel your appointment with{' '}
          <strong>{cancellingAppt?.doctorName}</strong> on{' '}
          <strong>{formatDate(cancellingAppt?.appointmentDate)}</strong> at{' '}
          <strong>{formatTime(cancellingAppt?.startTime)}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default PatientAppointmentsPage;
