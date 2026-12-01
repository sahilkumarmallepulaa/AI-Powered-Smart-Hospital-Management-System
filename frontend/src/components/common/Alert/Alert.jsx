import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import './Alert.css';

const ICON_MAP = {
  error: AlertCircle,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
};

export function Alert({ variant = 'info', title, children, onClose, className = '' }) {
  const Icon = ICON_MAP[variant] || Info;

  return (
    <div
      className={`alert alert-${variant} ${className}`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <Icon size={18} className="alert-icon" aria-hidden="true" />
      <div className="alert-content">
        {title && <div className="alert-title">{title}</div>}
        <div>{children}</div>
      </div>
      {onClose && (
        <button
          type="button"
          className="alert-close-btn"
          onClick={onClose}
          aria-label="Dismiss message"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default Alert;
