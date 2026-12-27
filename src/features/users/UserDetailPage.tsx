import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { Avatar } from '@/components/layout/Avatar';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { UserModerationActions } from '@/features/users/UserModerationActions';
import { adminPanelApi, type AdminUserDetail } from '@/lib/api/endpoints/adminPanel';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

function UserProfile({ user }: { user: AdminUserDetail }) {
  const rows: [string, string][] = [
    ['Email', `${user.email}${user.email_verified ? ' (verified)' : ' (unverified)'}`],
    ['Handle', `@${user.handle}`],
    ['Two-factor', user.two_factor_enabled ? 'Enabled' : 'Disabled'],
    ['Country', user.country_code ?? '—'],
    ['Locale', user.locale],
    ['Roles', user.roles.join(', ') || '—'],
    ['Joined', formatDateTime(user.created_at)],
    ['Last login', formatDateTime(user.last_login_at)],
    ['Suspended until', formatDateTime(user.suspended_until)],
  ];

  return (
    <div className="space-y-5 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.display_name} />
          <div>
            <p className="font-semibold text-fg">{user.display_name}</p>
            <p className="text-xs text-fg-muted">@{user.handle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={user.status} />
          {!user.email_verified ? <StatusBadge status="unverified" /> : null}
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium text-fg-muted">{label}</dt>
            <dd className="mt-0.5 break-words text-sm text-fg">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="border-t border-line pt-4">
        <UserModerationActions user={user} />
      </div>
    </div>
  );
}

function UserActivity({ userId }: { userId: string }) {
  const activity = useQuery({
    queryKey: ['admin', 'users', 'activity', userId],
    queryFn: ({ signal }) => adminPanelApi.userActivity(userId, signal),
  });
  const error = getErrorMessage(activity.error);

  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <h2 className="text-sm font-semibold text-fg">Activity audit</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {activity.isPending ? <p className="text-sm text-fg-muted">Loading activity...</p> : null}
      {activity.data?.items.length === 0 ? (
        <p className="text-sm text-fg-muted">No audit entries for this user.</p>
      ) : null}
      <ul className="divide-y divide-line/80">
        {activity.data?.items.map((log) => (
          <li key={log.id} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
            <span className="font-medium text-fg">{log.action}</span>
            <span className="text-xs text-fg-muted">{formatDateTime(log.occurred_at)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function UserDetailPage() {
  const { userId = '' } = useParams();
  const userQuery = useQuery({
    queryKey: ['admin', 'users', 'detail', userId],
    queryFn: ({ signal }) => adminPanelApi.getUser(userId, signal),
  });
  const error = getErrorMessage(userQuery.error);

  return (
    <div className="space-y-5">
      <Link
        className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted transition hover:text-primary"
        to="/users"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
        <span>Back to users</span>
      </Link>
      <PageHeader
        breadcrumbs={[
          { label: 'Admin', to: '/' },
          { label: 'Users', to: '/users' },
          { label: userQuery.data?.display_name ?? 'User detail' },
        ]}
        title={userQuery.data?.display_name ?? 'User detail'}
        description="Account profile, enforcement actions, and audit history."
      />
      {error ? <Alert variant="error">{error}</Alert> : null}
      {userQuery.isPending ? <p className="text-sm text-fg-muted">Loading user...</p> : null}
      {userQuery.data ? <UserProfile user={userQuery.data} /> : null}
      {userQuery.data ? <UserActivity userId={userId} /> : null}
    </div>
  );
}
