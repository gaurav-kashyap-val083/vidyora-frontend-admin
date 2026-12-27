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

function guardedAny(permissions: string[], path: string, element: ReactElement): RouteObject {
  return {
    element: <RequirePermission anyOf={permissions} />,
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
            'Platform-wide content management is out of scope for Phase 2 (admin screens S-33–S-45). Creators manage videos and courses in Studio.',
          ),
          guarded('moderation.read', 'moderation', <ModerationPage />),
          {
            path: 'taxonomy',
            element: <Navigate to="/categories" replace />,
          },
          guardedAny(['moderation.read', 'taxonomy.write'], 'categories', <TaxonomyPage />),
          guarded('plans.read', 'plans', <PlansPage />),
          placeholder(
            'subscriptions',
            'Subscriptions (not implemented)',
            'Subscription billing is deferred. No checkout or payment processing in Phase 2.',
          ),
          placeholder(
            'payments',
            'Payments (not implemented)',
            'Payments and refunds are deferred. Razorpay/Stripe integration is not part of Phase 2.',
            'S-39',
          ),
          placeholder(
            'coupons',
            'Coupons (not implemented)',
            'Coupon management is deferred alongside billing and payments.',
            'S-40',
          ),
          guarded('reports.read', 'reports', <ReportsPage />),
          guardedAny(
            ['announcements.read', 'announcements.write'],
            'announcements',
            <AnnouncementsPage />,
          ),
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
