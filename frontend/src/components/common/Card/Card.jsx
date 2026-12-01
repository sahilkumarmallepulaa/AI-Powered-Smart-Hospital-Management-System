import './Card.css';

export function Card({
  title,
  subtitle,
  headerAction,
  footer,
  elevated = false,
  className = '',
  children,
}) {
  return (
    <div className={`card ${elevated ? 'card-elevated' : ''} ${className}`}>
      {(title || subtitle || headerAction) && (
        <div className="card-header">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
}

export default Card;
