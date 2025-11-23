import { useEffect } from 'react';
import { useToast, Toast as ToastType } from '@/contexts/ToastContext';

interface ToastProps {
  toast: ToastType;
}

const Toast: React.FC<ToastProps> = ({ toast }) => {
  const { removeToast } = useToast();

  const getToastStyles = () => {
    const baseStyles = 'flex items-start space-x-3 p-4 rounded-lg shadow-lg border-l-4 backdrop-blur-sm';

    switch (toast.type) {
      case 'success':
        return `${baseStyles} bg-green-50 dark:bg-green-900/20 border-green-500`;
      case 'error':
        return `${baseStyles} bg-red-50 dark:bg-red-900/20 border-red-500`;
      case 'warning':
        return `${baseStyles} bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500`;
      case 'info':
        return `${baseStyles} bg-blue-50 dark:bg-blue-900/20 border-blue-500`;
      default:
        return `${baseStyles} bg-slate-50 dark:bg-slate-900/20 border-slate-500`;
    }
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '•';
    }
  };

  const getIconStyles = () => {
    const baseStyles = 'flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold';

    switch (toast.type) {
      case 'success':
        return `${baseStyles} bg-green-500 text-white`;
      case 'error':
        return `${baseStyles} bg-red-500 text-white`;
      case 'warning':
        return `${baseStyles} bg-yellow-500 text-white`;
      case 'info':
        return `${baseStyles} bg-blue-500 text-white`;
      default:
        return `${baseStyles} bg-slate-500 text-white`;
    }
  };

  const getTextStyles = () => {
    switch (toast.type) {
      case 'success':
        return 'text-green-800 dark:text-green-200';
      case 'error':
        return 'text-red-800 dark:text-red-200';
      case 'warning':
        return 'text-yellow-800 dark:text-yellow-200';
      case 'info':
        return 'text-blue-800 dark:text-blue-200';
      default:
        return 'text-slate-800 dark:text-slate-200';
    }
  };

  return (
    <div className={getToastStyles()}>
      <div className={getIconStyles()}>
        {getIcon()}
      </div>
      <div className="flex-1">
        <p className={`text-sm font-medium ${getTextStyles()}`}>
          {toast.message}
        </p>
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
      >
        <span className="text-lg">×</span>
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts } = useToast();

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md w-full pointer-events-none">
      <div className="space-y-2 pointer-events-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-slide-in-right"
          >
            <Toast toast={toast} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Toast;
