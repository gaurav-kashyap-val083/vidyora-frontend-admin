import { lazy, Suspense } from 'react';

import { FinanceRouteFallback } from '@/features/finance/FinanceRouteFallback';

const PaymentsPage = lazy(() =>
  import('./PaymentsPage').then((m) => ({ default: m.PaymentsPage })),
);

/** Lazy S-39 element, shared by the feature routes and the router's placeholder mapping. */
export function PaymentsAdminPage() {
  return (
    <Suspense fallback={<FinanceRouteFallback />}>
      <PaymentsPage />
    </Suspense>
  );
}
