import { AlertTriangle, CheckCircle2, Info, X, XCircle, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type AlertVariant = 'error' | 'info' | 'success' | 'warning';

const styles: Record<AlertVariant, string> = {
  error:
    'border-danger-500/30 bg-danger-50 text-danger-700 dark:bg-danger-700/20 dark:text-danger-100',
  info: 'border-info-500/30 bg-info-50 text-info-700 dark:bg-info-700/20 dark:text-info-100',
  success:
    'border-success-500/30 bg-success-50 text-success-700 dark:bg-success-700/20 dark:text-success-100',
  warning:
    'border-warning-500/30 bg-warning-50 text-warning-700 dark:bg-warning-700/20 dark:text-warning-100',
};

const icons: Record<AlertVariant, LucideIcon> = {
  error: XCircle,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
};

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
  /** Full-width, square-cornered strip for page-top announcements. */
  banner?: boolean;
  onDismiss?: () => void;
  action?: ReactNode;
}

export function Alert({
  variant = 'info',
  title,
  children,
  className,
  banner,
  onDismiss,
  action,
}: AlertProps) {
  const Icon = icons[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2 border px-3 py-2 text-sm',
        banner ? 'rounded-none border-x-0' : 'rounded-lg',
        styles[variant],
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
      {onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="-m-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-surface/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:h-11 max-sm:w-11"
        >
          <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
}
