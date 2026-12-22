import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';

import { RequireAdmin } from '@/app/guards/RequireAdmin';
import { AdminShell } from '@/components/layout/AdminShell';
import { AdminLoginPage } from '@/features/auth/AdminLoginPage';
import { announcementsAdminRoutes } from '@/features/announcements/routes';
import { auditAdminRoutes } from '@/features/audit/routes';
import { channelsAdminRoutes } from '@/features/channels/routes';
import { couponsAdminRoutes } from '@/features/coupons/routes';
import { moderationAdminRoutes } from '@/features/moderation/routes';
import { overviewAdminRoutes } from '@/features/overview/routes';
import { paymentsAdminRoutes } from '@/features/payments/routes';
import { plansAdminRoutes } from '@/features/plans/routes';
import { reportsAdminRoutes } from '@/features/reports/routes';
import { settingsAdminRoutes } from '@/features/settings/routes';
import { taxonomyAdminRoutes } from '@/features/taxonomy/routes';
import { usersAdminRoutes } from '@/features/users/routes';

// Earlier shell paths kept working after the nav was aligned to S-33..S-45.
const legacyRedirects: RouteObject[] = [
  { path: 'categories', element: <Navigate to="/taxonomy" replace /> },
  { path: 'subscriptions', element: <Navigate to="/payments" replace /> },
  { path: 'content', element: <Navigate to="/channels" replace /> },
  { path: 'staff', element: <Navigate to="/" replace /> },
];

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <AdminLoginPage />,
  },
  {
    element: <RequireAdmin />,
    children: [
      {
        element: <AdminShell />,
        children: [
          ...overviewAdminRoutes,
          ...usersAdminRoutes,
          ...channelsAdminRoutes,
          ...moderationAdminRoutes,
          ...taxonomyAdminRoutes,
          ...plansAdminRoutes,
          ...paymentsAdminRoutes,
          ...couponsAdminRoutes,
          ...reportsAdminRoutes,
          ...announcementsAdminRoutes,
          ...auditAdminRoutes,
          ...settingsAdminRoutes,
          ...legacyRedirects,
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
