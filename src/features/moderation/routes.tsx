import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

/** Moderator and Super admin (04-screens/admin-panel.md S-37). */
const MODERATION_ROLES = ['moderator', 'super_admin'] as const;

export const moderationAdminRoutes: RouteObject[] = [
  {
    path: 'moderation',
    element: <RoleGuard minRole="moderator" allow={MODERATION_ROLES} />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./ModerationPage')).ModerationPage }),
      },
    ],
  },
];
