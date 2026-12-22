import { lazy, Suspense } from 'react';

import { FinanceRouteFallback } from '@/features/finance/FinanceRouteFallback';

const ReportsPage = lazy(() => import('./ReportsPage').then((m) => ({ default: m.ReportsPage })));

/** Lazy S-45 element, shared by the feature routes and the router's placeholder mapping. */
export function ReportsAdminPage() {
  return (
    <Suspense fallback={<FinanceRouteFallback />}>
      <ReportsPage />
    </Suspense>
  );
}
