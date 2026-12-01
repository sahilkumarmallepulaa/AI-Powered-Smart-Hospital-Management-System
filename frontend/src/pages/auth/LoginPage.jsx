import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Activity, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import {
  AUTH_FAILURE_REASONS,
  getDashboardRouteByRole,
  ROUTES,
} from '../../utils/constants.js';
import Navbar from '../../components/layout/Navbar.jsx';
import Footer from '../../components/layout/Footer.jsx';
import Card from '../../components/common/Card/Card.jsx';
import Input from '../../components/common/Input/Input.jsx';
import Button from '../../components/common/Button/Button.jsx';
import Alert from '../../components/common/Alert/Alert.jsx';
import './LoginPage.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const authErrorParam = searchParams.get('authError');
  const registeredParam = searchParams.get('registered');

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!formData.password) {
      errors.password = 'Password is required.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const authData = await login(formData);
      const targetRoute = getDashboardRouteByRole(authData?.user?.role);
      navigate(targetRoute, { replace: true });
    } catch (err) {
      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((detail) => {
          if (detail.field) {
            mapped[detail.field] = detail.message;
          }
        });
        setFieldErrors(mapped);
      }
      setServerError(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />

      <main className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo-mark" aria-hidden="true">
              <Activity size={24} />
            </div>
            <h1>Sign In to SmartMed</h1>
            <p>Access your clinical or patient management portal</p>
          </div>

          <Card elevated>
            {registeredParam === 'true' && !serverError && (
              <Alert variant="success" title="Account Created">
                Your patient account has been registered. Please sign in below.
              </Alert>
            )}

            {authErrorParam === AUTH_FAILURE_REASONS.SESSION_EXPIRED && !serverError && (
              <Alert variant="warning" title="Session Expired">
                Your authenticated session has expired or is no longer valid. Please sign in again.
              </Alert>
            )}

            {authErrorParam === AUTH_FAILURE_REASONS.PROFILE_NOT_FOUND && !serverError && (
              <Alert variant="error" title="Profile Unavailable">
                Your user profile could not be loaded. Please sign in again or contact hospital support.
              </Alert>
            )}

            {serverError && (
              <Alert
                variant="error"
                title="Sign-In Failed"
                onClose={() => setServerError('')}
              >
                {serverError}
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@hospital.org"
                autoComplete="email"
                error={fieldErrors.email}
                required
              />

              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                error={fieldErrors.password}
                required
                rightElement={
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                Sign In
              </Button>
            </form>

            <p className="auth-footer-link">
              New patient?{' '}
              <Link to={ROUTES.REGISTER}>Create a Patient Account</Link>
            </p>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
