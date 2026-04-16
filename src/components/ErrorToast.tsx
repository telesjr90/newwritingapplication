import * as React from 'react';
import '@/components/styles/error.css';

interface ErrorToastProps {
  message: string;
  duration?: number;
  onClose?: () => void;
}

export const ErrorToast = ({
  message,
  duration = 5000,
  onClose,
}: ErrorToastProps): JSX.Element => {
  const [isClosing, setIsClosing] = React.useState(false);

  const handleClose = React.useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      onClose?.();
    }, 300); // Match animation duration
  }, [onClose]);

  React.useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(handleClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, handleClose]);

  return (
    <div className={`error-toast ${isClosing ? 'closing' : ''}`}>
      <p className="error-toast-message">{message}</p>
      <button
        className="error-toast-close"
        onClick={handleClose}
        aria-label="Close error message"
      >
        ×
      </button>
    </div>
  );
}; 
