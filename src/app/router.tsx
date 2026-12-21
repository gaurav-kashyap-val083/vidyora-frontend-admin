import { createBrowserRouter, Navigate } from 'react-router-dom';

import { RequireAdmin } from '@/app/guards/RequireAdmin';
import { AdminLayout } from '@/app/layouts/AdminLayout';
import { AdminPagePlaceholder } from '@/components/layout/AdminPagePlaceholder';
import { AdminLoginPage } from '@/features/auth/AdminLoginPage';
import { OverviewPage } from '@/features/overview/OverviewPage';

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
          { index: true, element: <OverviewPage /> },
          {
            path: 'users',
            element: (
              <AdminPagePlaceholder
                title="Users"
                screen="S-34"
                description="User search and management will be implemented in the admin users task."
              />
            ),
          },
          {
            path: 'channels',
            element: (
              <AdminPagePlaceholder
                title="Channels"
                screen="S-36"
                description="Channel management will be implemented in the admin channels task."
              />
            ),
          },
          {
            path: 'content',
            element: (
              <AdminPagePlaceholder
                title="Content"
                description="Content management will be implemented in the admin content task."
              />
            ),
          },
          {
            path: 'moderation',
            element: (
              <AdminPagePlaceholder
                title="Moderation"
                screen="S-37"
                description="The moderation queue will be implemented in the admin moderation task."
              />
            ),
          },
          {
            path: 'categories',
            element: (
              <AdminPagePlaceholder
                title="Categories"
                screen="S-41"
                description="Taxonomy management will be implemented in the admin taxonomy task."
              />
            ),
          },
          {
            path: 'plans',
            element: (
              <AdminPagePlaceholder
                title="Plans"
                screen="S-38"
                description="Plan management will be implemented in the admin plans task."
              />
            ),
          },
          {
            path: 'subscriptions',
            element: (
              <AdminPagePlaceholder
                title="Subscriptions"
                description="Subscription management will be implemented in the admin billing task."
              />
            ),
          },
          {
            path: 'payments',
            element: (
              <AdminPagePlaceholder
                title="Payments"
                screen="S-39"
                description="Payments and refunds will be implemented in the admin payments task."
              />
            ),
          },
          {
            path: 'coupons',
            element: (
              <AdminPagePlaceholder
                title="Coupons"
                screen="S-40"
                description="Coupon management will be implemented in the admin coupons task."
              />
            ),
          },
          {
            path: 'reports',
            element: (
              <AdminPagePlaceholder
                title="Reports"
                screen="S-45"
                description="Reports will be implemented in the admin reports task."
              />
            ),
          },
          {
            path: 'announcements',
            element: (
              <AdminPagePlaceholder
                title="Announcements"
                screen="S-44"
                description="Announcements will be implemented in the admin announcements task."
              />
            ),
          },
          {
            path: 'audit-logs',
            element: (
              <AdminPagePlaceholder
                title="Audit logs"
                screen="S-42"
                description="Audit logs will be implemented in the admin audit task."
              />
            ),
          },
          {
            path: 'settings',
            element: (
              <AdminPagePlaceholder
                title="Settings"
                screen="S-43"
                description="Platform settings will be implemented in the admin settings task."
              />
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
