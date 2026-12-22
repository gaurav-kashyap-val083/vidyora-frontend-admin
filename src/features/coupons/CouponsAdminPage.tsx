import { lazy, Suspense } from 'react';

import { FinanceRouteFallback } from '@/features/finance/FinanceRouteFallback';

const CouponsPage = lazy(() => import('./CouponsPage').then((m) => ({ default: m.CouponsPage })));

/** Lazy S-40 element, shared by the feature routes and the router's placeholder mapping. */
export function CouponsAdminPage() {
  return (
    <Suspense fallback={<FinanceRouteFallback />}>
      <CouponsPage />
    </Suspense>
  );
}
