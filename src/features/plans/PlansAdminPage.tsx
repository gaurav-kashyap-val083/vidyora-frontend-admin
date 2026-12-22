import { lazy, Suspense } from 'react';

import { FinanceRouteFallback } from '@/features/finance/FinanceRouteFallback';

const PlansPage = lazy(() => import('./PlansPage').then((m) => ({ default: m.PlansPage })));

/** Lazy S-38 element, shared by the feature routes and the router's placeholder mapping. */
export function PlansAdminPage() {
  return (
    <Suspense fallback={<FinanceRouteFallback />}>
      <PlansPage />
    </Suspense>
  );
}
