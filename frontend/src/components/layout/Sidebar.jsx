import { NavLink } from 'react-router-dom';
import {
  Activity,
  Calendar,
  ClipboardList,
  FileText,
  HeartPulse,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES, ROUTES } from '../../utils/constants.js';

const ROLE_MENU_ITEMS = {
  [ROLES.ADMIN]: [
    { label: 'Overview', to: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
    { label: 'User Accounts', to: ROUTES.ADMIN_DASHBOARD, icon: Users, tag: 'Next', disabled: true },
    { label: 'Doctors & Staff', to: ROUTES.ADMIN_DASHBOARD, icon: Stethoscope, tag: 'Next', disabled: true },
    { label: 'Hospital Records', to: ROUTES.ADMIN_DASHBOARD, icon: FileText, tag: 'Next', disabled: true },
    { label: 'Security & Audit', to: ROUTES.ADMIN_DASHBOARD, icon: ShieldCheck, tag: 'Next', disabled: true },
  ],
  [ROLES.DOCTOR]: [
    { label: 'Clinical Overview', to: ROUTES.DOCTOR_DASHBOARD, icon: LayoutDashboard },
    { label: 'My Appointments', to: ROUTES.DOCTOR_DASHBOARD, icon: Calendar, tag: 'Next', disabled: true },
    { label: 'Medical Records (EHR)', to: ROUTES.DOCTOR_DASHBOARD, icon: FileText, tag: 'Next', disabled: true },
    { label: 'Patient Assessments', to: ROUTES.DOCTOR_DASHBOARD, icon: HeartPulse, tag: 'Next', disabled: true },
  ],
  [ROLES.PATIENT]: [
    { label: 'Patient Overview', to: ROUTES.PATIENT_DASHBOARD, icon: LayoutDashboard },
    { label: 'My Profile', to: ROUTES.PATIENT_PROFILE, icon: UserCircle },
    { label: 'Appointments', to: ROUTES.PATIENT_APPOINTMENTS, icon: Calendar },
    { label: 'My Medical Records', to: ROUTES.PATIENT_MEDICAL_RECORDS, icon: FileText },
    { label: 'Symptom Checker', to: ROUTES.PATIENT_SYMPTOM_CHECKER, icon: HeartPulse },
  ],
  [ROLES.RECEPTIONIST]: [
    { label: 'Front Desk Overview', to: ROUTES.RECEPTIONIST_DASHBOARD, icon: LayoutDashboard },
    { label: 'Appointments Queue', to: ROUTES.RECEPTIONIST_DASHBOARD, icon: ClipboardList, tag: 'Next', disabled: true },
    { label: 'Patient Check-In', to: ROUTES.RECEPTIONIST_DASHBOARD, icon: UserCheck, tag: 'Next', disabled: true },
    { label: 'Doctor Directory', to: ROUTES.RECEPTIONIST_DASHBOARD, icon: Stethoscope, tag: 'Next', disabled: true },
  ],
};

export function Sidebar({ isOpen, onClose }) {
  const { role } = useAuth();
  const menuItems = ROLE_MENU_ITEMS[role] || [];

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Role navigation">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="brand-mark" aria-hidden="true">
              <Activity size={18} />
            </span>
            <span>SmartMed HMS</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">{role ? `${role} PORTAL` : 'NAVIGATION'}</div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            if (item.disabled) {
              return (
                <div
                  key={item.label}
                  className="sidebar-link"
                  aria-disabled="true"
                  title="Available in upcoming feature milestones"
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.tag && <span className="sidebar-link-tag">{item.tag}</span>}
                </div>
              );
            }

            return (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          Role-scoped clinical & operational workspace
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
