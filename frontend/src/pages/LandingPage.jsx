import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CalendarCheck,
  FileSpreadsheet,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { authService } from '../services/authService.js';
import { getDashboardRouteByRole, ROUTES } from '../utils/constants.js';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Button from '../components/common/Button/Button.jsx';
import Card from '../components/common/Card/Card.jsx';
import Badge from '../components/common/Badge/Badge.jsx';

export function LandingPage() {
  const { isAuthenticated, role } = useAuth();
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    let ignore = false;
    authService
      .checkHealth()
      .then((res) => {
        if (!ignore && res?.data?.status === 'UP') {
          setBackendStatus('up');
        }
      })
      .catch(() => {
        if (!ignore) {
          setBackendStatus('offline');
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="landing-page">
      <Navbar />

      <main className="landing-main">
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <div className="hero-eyebrow">
                <Activity size={14} aria-hidden="true" />
                <span>Smart Clinical Operations Platform</span>
              </div>
              <h1 className="hero-title">
                Modern Hospital Care &amp; Intelligent Triage
              </h1>
              <p className="hero-subtitle">
                Unified digital portal connecting patients, physicians, reception teams, and
                administrators with secure electronic health records and clinical triage support.
              </p>

              <div className="hero-actions">
                {isAuthenticated ? (
                  <Link to={getDashboardRouteByRole(role)}>
                    <Button variant="primary" size="lg">
                      Open My Portal
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to={ROUTES.REGISTER}>
                      <Button variant="primary" size="lg">
                        Register as Patient
                      </Button>
                    </Link>
                    <Link to={ROUTES.LOGIN}>
                      <Button variant="outline" size="lg">
                        Staff &amp; Patient Sign In
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>

            <Card
              title="System Status"
              subtitle="Live hospital API connectivity"
              elevated
              headerAction={
                backendStatus === 'up' ? (
                  <Badge variant="success">API Operational</Badge>
                ) : backendStatus === 'checking' ? (
                  <Badge variant="info">Checking...</Badge>
                ) : (
                  <Badge variant="warning">Backend Offline</Badge>
                )
              }
            >
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
                Role-based dashboards protect clinical workflows for every hospital department.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                <Badge variant="success">PATIENT</Badge>
                <Badge variant="info">DOCTOR</Badge>
                <Badge variant="warning">RECEPTIONIST</Badge>
                <Badge variant="danger">ADMIN</Badge>
              </div>
            </Card>
          </div>
        </section>

        <section className="features-section">
          <div className="container">
            <div className="section-header">
              <h2>Core Hospital Modules</h2>
              <p>
                Built on strict role-based security, transactional data integrity, and safe clinical
                decision guidance.
              </p>
            </div>

            <div className="features-grid">
              <Card>
                <div className="feature-icon-box" aria-hidden="true">
                  <CalendarCheck size={22} />
                </div>
                <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
                  Appointment Scheduling
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                  Conflict-free booking across doctors and time slots coordinated by patients and
                  front-desk reception.
                </p>
              </Card>

              <Card>
                <div className="feature-icon-box" aria-hidden="true">
                  <FileSpreadsheet size={22} />
                </div>
                <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
                  Medical Records (EHR)
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                  Structured longitudinal visit notes, vitals, and diagnosis histories protected by
                  strict privacy access rules.
                </p>
              </Card>

              <Card>
                <div className="feature-icon-box" aria-hidden="true">
                  <HeartPulse size={22} />
                </div>
                <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
                  Symptom Triage Support
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                  Structured red-flag screening and rule-based urgency guidance designed with
                  non-diagnostic clinical safety notices.
                </p>
              </Card>

              <Card>
                <div className="feature-icon-box" aria-hidden="true">
                  <ShieldCheck size={22} />
                </div>
                <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
                  Stateless JWT Security
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                  Server-authoritative Spring Security RBAC, BCrypt credential hashing, and scoped
                  hospital portals.
                </p>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default LandingPage;
