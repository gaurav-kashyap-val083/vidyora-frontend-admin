import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

/** Super admin only (04-screens/admin-panel.md S-42). Path matches nav `/audit-logs`. */
export const auditAdminRoutes: RouteObject[] = [
  {
    path: 'audit-logs',
    element: <RoleGuard minRole="super_admin" allow={['super_admin']} />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./AuditLogPage')).AuditLogPage }),
      },
    ],
  },
];
