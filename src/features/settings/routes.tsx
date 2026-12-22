import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

/** Super admin only (04-screens/admin-panel.md S-43). */
export const settingsAdminRoutes: RouteObject[] = [
  {
    path: 'settings',
    element: <RoleGuard minRole="super_admin" allow={['super_admin']} />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./SettingsPage')).SettingsPage }),
      },
    ],
  },
];
