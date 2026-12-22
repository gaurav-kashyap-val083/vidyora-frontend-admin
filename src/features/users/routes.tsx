import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

/** Support, Moderator and Super admin (04-screens/admin-panel.md S-34). */
const USERS_ROLES = ['support', 'moderator', 'super_admin'] as const;

export const usersAdminRoutes: RouteObject[] = [
  {
    path: 'users',
    element: <RoleGuard minRole="support" allow={USERS_ROLES} />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./UsersPage')).UsersPage }),
      },
      {
        path: ':id',
        lazy: async () => ({ Component: (await import('./UserDetailPage')).UserDetailPage }),
      },
    ],
  },
];
