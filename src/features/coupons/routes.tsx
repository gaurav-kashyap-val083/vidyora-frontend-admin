import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

import { CouponsAdminPage } from './CouponsAdminPage';

/** Mount under the admin shell. Guard: finance or higher (server re-checks every call). */
export const couponsAdminRoutes: RouteObject[] = [
  {
    path: 'coupons',
    element: <RoleGuard minRole="finance" />,
    children: [{ index: true, element: <CouponsAdminPage /> }],
  },
];
