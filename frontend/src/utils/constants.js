export const API_BASE_URL = '/api';

export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  CURRENT_USER: '/users/me',
  HEALTH: '/v1/health',

  PATIENTS: '/patients',
  PATIENT_ME: '/patients/me',
  DOCTORS: '/doctors',
  APPOINTMENTS: '/appointments',
  APPOINTMENTS_MY: '/appointments/my',
  MEDICAL_RECORDS: '/medical-records',
  MEDICAL_RECORDS_MY: '/medical-records/my',
  SYMPTOM_ASSESSMENTS: '/symptom-assessments',
  SYMPTOM_ASSESSMENTS_MY: '/symptom-assessments/my',
};

export const ROLES = {
  ADMIN: 'ADMIN',
  DOCTOR: 'DOCTOR',
  PATIENT: 'PATIENT',
  RECEPTIONIST: 'RECEPTIONIST',
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ADMIN_DASHBOARD: '/admin/dashboard',
  DOCTOR_DASHBOARD: '/doctor/dashboard',
  PATIENT_DASHBOARD: '/patient/dashboard',
  PATIENT_PROFILE: '/patient/profile',
  PATIENT_APPOINTMENTS: '/patient/appointments',
  PATIENT_MEDICAL_RECORDS: '/patient/medical-records',
  PATIENT_SYMPTOM_CHECKER: '/patient/symptom-checker',
  RECEPTIONIST_DASHBOARD: '/receptionist/dashboard',
  UNAUTHORIZED: '/unauthorized',
};

export const ROLE_DASHBOARDS = {
  [ROLES.ADMIN]: ROUTES.ADMIN_DASHBOARD,
  [ROLES.DOCTOR]: ROUTES.DOCTOR_DASHBOARD,
  [ROLES.PATIENT]: ROUTES.PATIENT_DASHBOARD,
  [ROLES.RECEPTIONIST]: ROUTES.RECEPTIONIST_DASHBOARD,
};

export const AUTH_FAILURE_REASONS = {
  SESSION_EXPIRED: 'session_expired',
  PROFILE_NOT_FOUND: 'profile_not_found',
};

export function normalizeRole(role) {
  if (!role || typeof role !== 'string') {
    return null;
  }
  return role.replace(/^ROLE_/i, '').toUpperCase();
}

export function getDashboardRouteByRole(role) {
  const normalized = normalizeRole(role);
  return ROLE_DASHBOARDS[normalized] || ROUTES.HOME;
}
