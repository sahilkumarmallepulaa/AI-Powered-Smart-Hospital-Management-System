import { useId } from 'react';
import './Input.css';

export function Input({
  label,
  id,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  required = false,
  autoComplete,
  rightElement,
  disabled = false,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || `${name || 'input'}-${generatedId}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="form-required" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="input-wrapper">
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`form-input ${error ? 'input-error' : ''} ${
            rightElement ? 'has-right-element' : ''
          }`}
          {...props}
        />
        {rightElement && <div className="input-right-slot">{rightElement}</div>}
      </div>
      {error && (
        <span id={errorId} className="input-error-text" role="alert">
          {error}
        </span>
      )}
      {!error && helperText && <span className="input-helper-text">{helperText}</span>}
    </div>
  );
}

export default Input;
