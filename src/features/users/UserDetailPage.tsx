import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';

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
    <div className="space-y-4 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <StatusBadge status={user.status} />
      <dl className="grid gap-3 sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium text-fg-muted">{label}</dt>
            <dd className="break-words text-sm text-fg">{value}</dd>
          </div>
        ))}
      </dl>
      <UserModerationActions user={user} />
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
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-fg">Activity audit</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {activity.isPending ? <p className="text-sm text-fg-muted">Loading activity...</p> : null}
      {activity.data?.items.length === 0 ? (
        <p className="text-sm text-fg-muted">No audit entries for this user.</p>
      ) : null}
      <ul className="space-y-2">
        {activity.data?.items.map((log) => (
          <li
            key={log.id}
            className="flex flex-wrap justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm"
          >
            <span className="font-medium text-fg">{log.action}</span>
            <span className="text-fg-muted">{formatDateTime(log.occurred_at)}</span>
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
    <div className="space-y-6">
      <Link className="text-sm text-primary hover:underline" to="/users">
        ← Back to users
      </Link>
      <PageHeader
        screen="S-35"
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
