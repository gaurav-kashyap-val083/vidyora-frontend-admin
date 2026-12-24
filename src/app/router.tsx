import type { ReactElement } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';

import { RequireAdmin } from '@/app/guards/RequireAdmin';
import { RequirePermission } from '@/app/guards/RequirePermission';
import { AdminLayout } from '@/app/layouts/AdminLayout';
import { AdminPagePlaceholder } from '@/components/layout/AdminPagePlaceholder';
import { AnnouncementsPage } from '@/features/announcements/AnnouncementsPage';
import { AuditLogsPage } from '@/features/audit/AuditLogsPage';
import { AdminLoginPage } from '@/features/auth/AdminLoginPage';
import { ChannelDetailPage } from '@/features/channels/ChannelDetailPage';
import { ChannelsPage } from '@/features/channels/ChannelsPage';
import { ModerationPage } from '@/features/moderation/ModerationPage';
import { OverviewPage } from '@/features/overview/OverviewPage';
import { PlansPage } from '@/features/plans/PlansPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { TaxonomyPage } from '@/features/taxonomy/TaxonomyPage';
import { UserDetailPage } from '@/features/users/UserDetailPage';
import { UsersPage } from '@/features/users/UsersPage';

function guarded(permission: string, path: string, element: ReactElement): RouteObject {
  return {
    element: <RequirePermission permission={permission} />,
    children: [{ path, element }],
  };
}

function placeholder(path: string, title: string, description: string, screen?: string) {
  return {
    path,
    element: <AdminPagePlaceholder title={title} screen={screen} description={description} />,
  };
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <AdminLoginPage />,
  },
  {
    element: <RequireAdmin />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          guarded('metrics.read', '/', <OverviewPage />),
          guarded('users.read', 'users', <UsersPage />),
          guarded('users.read', 'users/:userId', <UserDetailPage />),
          guarded('channels.read', 'channels', <ChannelsPage />),
          guarded('channels.read', 'channels/:channelId', <ChannelDetailPage />),
          placeholder(
            'content',
            'Content',
            'Content management will be implemented in the admin content task.',
          ),
          guarded('moderation.read', 'moderation', <ModerationPage />),
          guarded('moderation.read', 'categories', <TaxonomyPage />),
          guarded('plans.read', 'plans', <PlansPage />),
          placeholder(
            'subscriptions',
            'Subscriptions',
            'Subscription management will be implemented in the admin billing task.',
          ),
          placeholder(
            'payments',
            'Payments',
            'Payments and refunds will be implemented in the admin payments task.',
            'S-39',
          ),
          placeholder(
            'coupons',
            'Coupons',
            'Coupon management will be implemented in the admin coupons task.',
            'S-40',
          ),
          guarded('reports.read', 'reports', <ReportsPage />),
          guarded('announcements.write', 'announcements', <AnnouncementsPage />),
          guarded('audit.read', 'audit-logs', <AuditLogsPage />),
          guarded('settings.read', 'settings', <SettingsPage />),
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
