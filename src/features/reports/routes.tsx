import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

import { ReportsAdminPage } from './ReportsAdminPage';

/** Mount under the admin shell. Guard: finance or higher (server re-checks every call). */
export const reportsAdminRoutes: RouteObject[] = [
  {
    path: 'reports',
    element: <RoleGuard minRole="finance" />,
    children: [{ index: true, element: <ReportsAdminPage /> }],
  },
];
