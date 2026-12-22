import type { RouteObject } from 'react-router-dom';

import { RoleGuard } from '@/app/guards/RoleGuard';

/** Moderator and Super admin (04-screens/admin-panel.md S-36). */
const CHANNELS_ROLES = ['moderator', 'super_admin'] as const;

export const channelsAdminRoutes: RouteObject[] = [
  {
    path: 'channels',
    element: <RoleGuard minRole="moderator" allow={CHANNELS_ROLES} />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./ChannelsPage')).ChannelsPage }),
      },
      {
        path: ':id',
        lazy: async () => ({ Component: (await import('./ChannelDetailPage')).ChannelDetailPage }),
      },
    ],
  },
];
