import { Badge, type BadgeProps } from '@/components/ui/Badge';

const STATUS_VARIANTS: Record<string, BadgeProps['variant']> = {
  active: 'success',
  sent: 'success',
  resolved: 'success',
  open: 'warning',
  suspended: 'warning',
  in_review: 'info',
  banned: 'danger',
  deleted: 'danger',
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={STATUS_VARIANTS[status] ?? 'neutral'}>{status.replace(/_/g, ' ')}</Badge>;
}
