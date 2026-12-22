import { Skeleton } from '@/components/ui/Skeleton';

/** Suspense fallback while a lazy finance page chunk loads. */
export function FinanceRouteFallback() {
  return (
    <div aria-busy="true" aria-label="Loading page" className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-10 w-full max-w-md" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
