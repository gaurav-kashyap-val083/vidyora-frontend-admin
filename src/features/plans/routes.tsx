import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

import { PlansAdminPage } from './PlansAdminPage';

/** Mount under the admin shell. Guard: finance or higher (server re-checks every call). */
export const plansAdminRoutes: RouteObject[] = [
  {
    path: 'plans',
    element: <RoleGuard minRole="finance" />,
    children: [{ index: true, element: <PlansAdminPage /> }],
  },
];
