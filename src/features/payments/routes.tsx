import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

import { PaymentsAdminPage } from './PaymentsAdminPage';

/** Mount under the admin shell. Guard: finance or higher (server re-checks every call). */
export const paymentsAdminRoutes: RouteObject[] = [
  {
    path: 'payments',
    element: <RoleGuard minRole="finance" />,
    children: [{ index: true, element: <PaymentsAdminPage /> }],
  },
];
