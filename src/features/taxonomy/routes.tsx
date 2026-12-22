import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

/** Moderator and Super admin (04-screens/admin-panel.md S-41). */
const TAXONOMY_ROLES = ['moderator', 'super_admin'] as const;

export const taxonomyAdminRoutes: RouteObject[] = [
  {
    path: 'taxonomy',
    element: <RoleGuard minRole="moderator" allow={TAXONOMY_ROLES} />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./TaxonomyPage')).TaxonomyPage }),
      },
    ],
  },
];
