import { AlertTriangle } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retrying?: boolean;
  /** API request id shown so support can trace the failure. */
  requestId?: string;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong on our side',
  description = 'Try again in a moment. If it keeps happening, share the reference below with the engineering team.',
  onRetry,
  retrying,
  requestId,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-line bg-surface px-4 py-12 text-center',
        className,
      )}
    >
      <AlertTriangle aria-hidden="true" className="h-6 w-6 text-danger-600" strokeWidth={1.75} />
      <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
      <p className="max-w-md text-sm text-fg-muted">{description}</p>
      {requestId ? (
        <p className="font-mono text-[13px] text-fg-muted">Reference: {requestId}</p>
      ) : null}
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry} loading={retrying}>
          Retry
        </Button>
      ) : null}
    </div>
  );
}
