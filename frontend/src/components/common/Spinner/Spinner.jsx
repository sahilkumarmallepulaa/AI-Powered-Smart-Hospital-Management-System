import './Spinner.css';

export function Spinner({ size = 'md', fullScreen = false, text = '' }) {
  return (
    <div
      className={`spinner-container ${fullScreen ? 'spinner-fullscreen' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className={`spinner-ring spinner-${size}`} aria-hidden="true" />
      {text && <span>{text}</span>}
    </div>
  );
}

export default Spinner;
