import { AlertTriangle, Ban, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';

import { Badge, type BadgeProps } from '@/components/ui/Badge';

const STATUS_VARIANTS: Record<string, BadgeProps['variant']> = {
  active: 'success',
  healthy: 'success',
  ok: 'success',
  sent: 'success',
  resolved: 'success',
  verified: 'success',
  open: 'warning',
  suspended: 'warning',
  unverified: 'warning',
  degraded: 'warning',
  scheduled: 'info',
  in_review: 'info',
  banned: 'danger',
  deleted: 'danger',
  error: 'danger',
  failed: 'danger',
  draft: 'neutral',
  inactive: 'neutral',
  skipped: 'neutral',
};

function renderStatusIcon(variant: BadgeProps['variant']) {
  const cls = 'h-3 w-3 shrink-0';
  switch (variant) {
    case 'success':
      return <CheckCircle2 aria-hidden="true" className={cls} />;
    case 'warning':
      return <AlertTriangle aria-hidden="true" className={cls} />;
    case 'danger':
      return <Ban aria-hidden="true" className={cls} />;
    case 'info':
      return <Clock aria-hidden="true" className={cls} />;
    default:
      return null;
  }
}

function formatLabel(status: string): string {
  const text = status.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const normalized = status.toLowerCase();
  const variant = STATUS_VARIANTS[normalized] ?? 'neutral';
  const icon =
    normalized === 'error' || normalized === 'failed' ? (
      <XCircle aria-hidden="true" className="h-3 w-3 shrink-0" />
    ) : normalized === 'info' ? (
      <Info aria-hidden="true" className="h-3 w-3 shrink-0" />
    ) : (
      renderStatusIcon(variant)
    );

  return (
    <Badge variant={variant}>
      {icon}
      <span>{label ?? formatLabel(normalized)}</span>
    </Badge>
  );
}
