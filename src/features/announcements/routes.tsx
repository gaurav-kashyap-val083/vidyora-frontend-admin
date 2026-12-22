import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

/**
 * Moderator and Super admin open the page and write drafts; sending is super admin only
 * (the Send button is gated in the page and the API enforces it).
 */
const ANNOUNCEMENTS_ROLES = ['moderator', 'super_admin'] as const;

export const announcementsAdminRoutes: RouteObject[] = [
  {
    path: 'announcements',
    element: <RoleGuard minRole="moderator" allow={ANNOUNCEMENTS_ROLES} />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./AnnouncementsPage')).AnnouncementsPage }),
      },
    ],
  },
];
