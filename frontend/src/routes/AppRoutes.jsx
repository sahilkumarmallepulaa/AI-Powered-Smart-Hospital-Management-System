import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getDashboardRouteByRole, ROLES, ROUTES } from '../utils/constants.js';
import ProtectedRoute from './ProtectedRoute.jsx';
import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Spinner from '../components/common/Spinner/Spinner.jsx';

import LandingPage from '../pages/LandingPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import AdminDashboard from '../pages/dashboards/AdminDashboard.jsx';
import DoctorDashboard from '../pages/dashboards/DoctorDashboard.jsx';
import PatientDashboard from '../pages/dashboards/PatientDashboard.jsx';
import ReceptionistDashboard from '../pages/dashboards/ReceptionistDashboard.jsx';
import PatientProfilePage from '../pages/patient/PatientProfilePage.jsx';
import PatientAppointmentsPage from '../pages/patient/PatientAppointmentsPage.jsx';
import PatientMedicalRecordsPage from '../pages/patient/PatientMedicalRecordsPage.jsx';
import PatientSymptomCheckerPage from '../pages/patient/PatientSymptomCheckerPage.jsx';
import UnauthorizedPage from '../pages/UnauthorizedPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

function GuestOnlyRoute({ children }) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <Spinner fullScreen text="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={getDashboardRouteByRole(role)} replace />;
  }

  return children;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<LandingPage />} />

      <Route
        path={ROUTES.LOGIN}
        element={
          <GuestOnlyRoute>
            <LoginPage />
          </GuestOnlyRoute>
        }
      />

      <Route
        path={ROUTES.REGISTER}
        element={
          <GuestOnlyRoute>
            <RegisterPage />
          </GuestOnlyRoute>
        }
      />

      {/* Role-Protected Dashboards */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.DOCTOR]} />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.DOCTOR_DASHBOARD} element={<DoctorDashboard />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]} />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.PATIENT_DASHBOARD} element={<PatientDashboard />} />
          <Route path={ROUTES.PATIENT_PROFILE} element={<PatientProfilePage />} />
          <Route path={ROUTES.PATIENT_APPOINTMENTS} element={<PatientAppointmentsPage />} />
          <Route path={ROUTES.PATIENT_MEDICAL_RECORDS} element={<PatientMedicalRecordsPage />} />
          <Route path={ROUTES.PATIENT_SYMPTOM_CHECKER} element={<PatientSymptomCheckerPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.RECEPTIONIST]} />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.RECEPTIONIST_DASHBOARD} element={<ReceptionistDashboard />} />
        </Route>
      </Route>

      {/* Authenticated Forbidden Fallback */}
      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
