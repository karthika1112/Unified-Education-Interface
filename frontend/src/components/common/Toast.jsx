import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ICON_MAP = {
  success: { Icon: CheckCircle2, color: 'var(--color-success)' },
  error: { Icon: AlertCircle, color: 'var(--color-danger)' },
  warning: { Icon: AlertTriangle, color: 'var(--color-warning)' },
  info: { Icon: Info, color: 'var(--color-info)' },
};

/**
 * Reusable Toast notification item & container.
 */
export const Toast = ({ type = 'info', title, message, onClose }) => {
  const { Icon, color } = ICON_MAP[type] || ICON_MAP.info;

  return (
    <div className={`uei-toast uei-toast--${type}`} role="status" aria-live="polite">
      <Icon size={18} style={{ color, flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>
        {title && <div style={{ fontWeight: 600, marginBottom: '2px' }}>{title}</div>}
        {message && <div style={{ color: 'var(--color-text-secondary)' }}>{message}</div>}
      </div>
      {onClose && (
        <button type="button" className="uei-toast__close" onClick={onClose} aria-label="Close notification">
          <X size={15} />
        </button>
      )}
    </div>
  );
};

export const ToastContainer = ({ toasts = [], onDismiss }) => {
  if (!toasts.length) return null;

  return (
    <div className="uei-toast-container">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => onDismiss?.(toast.id)}
        />
      ))}
    </div>
  );
};

export default Toast;
