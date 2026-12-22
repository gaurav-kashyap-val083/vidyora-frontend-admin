import { Skeleton } from '@/components/ui/Skeleton';
import { useActiveSubscriberCount } from '@/lib/api/endpoints/plans';

export function PlanSubscriberCount({ planId }: { planId: string }) {
  const { data, isLoading, isError } = useActiveSubscriberCount(planId);
  if (isLoading) return <Skeleton className="h-4 w-10" />;
  if (isError) return <span className="text-fg-muted">—</span>;
  return <span className="tabular-nums">{new Intl.NumberFormat('en-IN').format(data ?? 0)}</span>;
}
