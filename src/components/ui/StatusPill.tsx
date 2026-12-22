import {
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  MinusCircle,
  RotateCcw,
  XCircle,
  AlertTriangle,
  CircleDot,
  type LucideIcon,
} from 'lucide-react';

import { Badge, type BadgeProps } from './Badge';

interface StatusStyle {
  variant: NonNullable<BadgeProps['variant']>;
  icon: LucideIcon;
  label: string;
}

// Colour is never the only signal: every status carries an icon and text (a11y checklist).
const STATUS_STYLES = {
  active: { variant: 'success', icon: CheckCircle2, label: 'Active' },
  verified: { variant: 'success', icon: CheckCircle2, label: 'Verified' },
  paid: { variant: 'success', icon: CheckCircle2, label: 'Paid' },
  resolved: { variant: 'success', icon: CheckCircle2, label: 'Resolved' },
  published: { variant: 'success', icon: CheckCircle2, label: 'Published' },
  suspended: { variant: 'warning', icon: Lock, label: 'Suspended' },
  past_due: { variant: 'warning', icon: AlertTriangle, label: 'Past due' },
  unverified: { variant: 'warning', icon: AlertTriangle, label: 'Unverified' },
  pending_deletion: { variant: 'warning', icon: Clock, label: 'Pending deletion' },
  pending: { variant: 'info', icon: Clock, label: 'Pending' },
  in_review: { variant: 'info', icon: Loader2, label: 'In review' },
  scheduled: { variant: 'info', icon: Clock, label: 'Scheduled' },
  open: { variant: 'primary', icon: CircleDot, label: 'Open' },
  banned: { variant: 'danger', icon: Ban, label: 'Banned' },
  failed: { variant: 'danger', icon: XCircle, label: 'Failed' },
  removed: { variant: 'danger', icon: XCircle, label: 'Removed' },
  refunded: { variant: 'neutral', icon: RotateCcw, label: 'Refunded' },
  partially_refunded: { variant: 'neutral', icon: RotateCcw, label: 'Partially refunded' },
  dismissed: { variant: 'neutral', icon: MinusCircle, label: 'Dismissed' },
  canceled: { variant: 'neutral', icon: MinusCircle, label: 'Canceled' },
  inactive: { variant: 'neutral', icon: MinusCircle, label: 'Inactive' },
  draft: { variant: 'neutral', icon: MinusCircle, label: 'Draft' },
} as const satisfies Record<string, StatusStyle>;

export type KnownStatus = keyof typeof STATUS_STYLES;

function humanize(status: string) {
  const text = status.replace(/_/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface StatusPillProps {
  /** Known statuses get a semantic colour and icon; unknown values render neutral. */
  status: KnownStatus | (string & {});
  label?: string;
  className?: string;
}

export function StatusPill({ status, label, className }: StatusPillProps) {
  const known: StatusStyle | undefined = (STATUS_STYLES as Record<string, StatusStyle>)[status];
  const Icon = known?.icon ?? MinusCircle;
  return (
    <Badge variant={known?.variant ?? 'neutral'} className={className} data-status={status}>
      <Icon aria-hidden="true" className="h-3 w-3" strokeWidth={1.75} />
      {label ?? known?.label ?? humanize(status)}
    </Badge>
  );
}
