import { toast } from 'sonner';

type ToastVariant = 'success' | 'error' | 'info' | 'warning';

const variantClass: Record<ToastVariant, string> = {
  success: 'border-success-100 bg-surface text-fg',
  error: 'border-danger-100 bg-surface text-fg',
  info: 'border-info-100 bg-surface text-fg',
  warning: 'border-warning-100 bg-surface text-fg',
};

function showToast(variant: ToastVariant, message: string, description?: string) {
  const options = { description, className: variantClass[variant] };
  switch (variant) {
    case 'success':
      return toast.success(message, options);
    case 'error':
      return toast.error(message, options);
    case 'warning':
      return toast.warning(message, options);
    case 'info':
    default:
      return toast.info(message, options);
  }
}

export const adminToast = {
  success: (message: string, description?: string) => showToast('success', message, description),
  error: (message: string, description?: string) => showToast('error', message, description),
  info: (message: string, description?: string) => showToast('info', message, description),
  warning: (message: string, description?: string) => showToast('warning', message, description),
  dismiss: toast.dismiss,
};

export { toast };
