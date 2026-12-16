import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type AlertVariant = 'error' | 'info' | 'success';

const styles: Record<AlertVariant, string> = {
  error: 'border-danger-100 bg-danger-50 text-danger-700',
  info: 'border-info-100 bg-info-50 text-info-700',
  success: 'border-success-100 bg-success-50 text-success-700',
};

export function Alert({
  variant = 'info',
  children,
  className,
}: {
  variant?: AlertVariant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn('rounded-lg border px-3 py-2 text-sm', styles[variant], className)}
    >
      {children}
    </div>
  );
}
