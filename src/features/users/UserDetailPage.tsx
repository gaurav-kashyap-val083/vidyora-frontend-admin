import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { z } from 'zod';
import { zodResolver } from '@/lib/forms/zodResolver';
import { useForm } from 'react-hook-form';

import { ApiErrorState } from '@/components/data/ApiErrorState';
import { KeyValueList } from '@/components/data/KeyValueList';
import { Timeline, type TimelineItem } from '@/components/data/Timeline';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusPill } from '@/components/ui/StatusPill';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { formatDate, formatDateTime, titleCase } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  usePatchUser,
  useAdminUser,
  useUserActivity,
  type ActivityEvent,
  type AdminUserDetail,
} from '@/lib/api/endpoints/adminUsers';
import { RoleGate } from '@/lib/roles';

import { UserActions } from './UserActions';
import { UserEnrollmentsTab } from './UserEnrollmentsTab';
import { UserPurchasesTab } from './UserPurchasesTab';
import { UserReportsTab } from './UserReportsTab';

const TONE: Record<ActivityEvent['kind'], NonNullable<TimelineItem['tone']>> = {
  audit: 'info',
  moderation: 'warning',
  strike: 'danger',
  session: 'neutral',
};

const profileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, 'Add a display name.')
    .max(80, 'Keep it under 80 characters.'),
  country_code: z
    .string()
    .trim()
    .refine((value) => value === '' || /^[A-Za-z]{2}$/.test(value), 'Use a 2-letter country code.'),
  notes_internal: z.string().max(2000, 'Keep notes under 2,000 characters.'),
});
type ProfileForm = z.infer<typeof profileSchema>;

function ProfileEditor({ user, onDone }: { user: AdminUserDetail; onDone: () => void }) {
  const patch = usePatchUser();
  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      display_name: user.display_name,
      country_code: user.country_code ?? '',
      notes_internal: user.notes_internal ?? '',
    },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await patch.mutateAsync({
        id: user.id,
        vars: {
          display_name: values.display_name,
          country_code: values.country_code ? values.country_code.toUpperCase() : null,
          notes_internal: values.notes_internal || null,
        },
      });
      adminToast.success('Profile saved');
      onDone();
    } catch (error) {
      adminToast.error("Couldn't save the profile", adminErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input
        label="Display name"
        {...form.register('display_name')}
        error={form.formState.errors.display_name?.message}
      />
      <Input
        label="Country code"
        hint="Two letters, for example IN."
        {...form.register('country_code')}
        error={form.formState.errors.country_code?.message}
      />
      <Textarea
        label="Internal notes"
        hint="Only staff can see these."
        rows={4}
        {...form.register('notes_internal')}
        error={form.formState.errors.notes_internal?.message}
      />
      <div className="flex gap-2">
        <Button type="submit" loading={patch.isPending}>
          Save changes
        </Button>
        <Button variant="secondary" onClick={onDone} disabled={patch.isPending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function ActivityTab({ userId }: { userId: string }) {
  const activity = useUserActivity(userId);
  if (activity.isPending) return <Skeleton className="h-40 w-full" />;
  if (activity.error) {
    return <ApiErrorState error={activity.error} onRetry={() => void activity.refetch()} />;
  }
  const items: TimelineItem[] = activity.data.items.map((event, index) => ({
    id: `${event.at}-${index}`,
    title: event.summary,
    at: event.at,
    description: titleCase(event.kind),
    tone: TONE[event.kind],
  }));
  if (items.length === 0) {
    return (
      <EmptyState
        headingLevel="h3"
        title="No activity yet"
        description="Admin actions, strikes and sessions for this user will appear here."
      />
    );
  }
  return <Timeline items={items} label="User activity" />;
}

export function UserDetailPage() {
  const { id = '' } = useParams();
  const query = useAdminUser(id);
  const [editing, setEditing] = useState(false);

  if (query.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (query.error) {
    return (
      <div className="space-y-6">
        <PageHeader title="User" />
        <ApiErrorState
          error={query.error}
          title="Couldn't load this user"
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
        <Link to="/users" className="text-sm text-primary hover:underline">
          Back to users
        </Link>
      </div>
    );
  }

  const user = query.data;
  const strikesOpen = user.active_strikes > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.display_name}
        description={`${user.email} · joined ${formatDate(user.created_at)}${user.country_code ? ` · ${user.country_code}` : ''}`}
        actions={<UserActions user={user} layout="buttons" />}
      />
      {user.status === 'suspended' && user.suspended_until ? (
        <Alert variant="warning" title="Suspended">
          Access returns on {formatDateTime(user.suspended_until)} unless an admin restores it
          sooner.
        </Alert>
      ) : null}
      {user.status === 'banned' ? (
        <Alert variant="error" title="Banned">
          This account can't sign in.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Status', <StatusPill key="s" status={user.status} />],
          ['Active sessions', user.active_sessions],
          [
            'Active strikes',
            strikesOpen ? (
              <span key="k" className="text-danger-600 dark:text-danger-100">
                {user.active_strikes}
              </span>
            ) : (
              0
            ),
          ],
          ['Last sign-in', formatDateTime(user.last_login_at)],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs font-medium text-fg-muted">{label}</p>
            <div className="mt-1 text-lg font-semibold text-fg">{value}</div>
          </div>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList aria-label="User sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="channels">Channels ({user.channels.length})</TabsTrigger>
          <TabsTrigger value="purchases">Purchases</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-2">
            <section
              aria-labelledby="profile-heading"
              className="rounded-xl border border-line bg-surface p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 id="profile-heading" className="font-display text-base font-semibold text-fg">
                  Profile and flags
                </h2>
                <RoleGate minRole="super_admin" allow={['super_admin']}>
                  {editing ? null : (
                    <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                      <Pencil aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                      Edit
                    </Button>
                  )}
                </RoleGate>
              </div>
              {editing ? (
                <ProfileEditor user={user} onDone={() => setEditing(false)} />
              ) : (
                <KeyValueList
                  items={[
                    { label: 'Handle', value: `@${user.handle}`, mono: true },
                    { label: 'User id', value: user.id, mono: true },
                    { label: 'Email verified', value: user.email_verified ? 'Yes' : 'No' },
                    { label: 'Two-factor', value: user.two_factor_enabled ? 'On' : 'Off' },
                    { label: 'Creator', value: user.is_creator ? 'Yes' : 'No' },
                    {
                      label: 'Admin roles',
                      value: user.admin_roles.length
                        ? user.admin_roles.map(titleCase).join(', ')
                        : 'None',
                    },
                    {
                      label: 'Plans',
                      value: user.plan_keys.length ? user.plan_keys.join(', ') : 'None',
                    },
                    { label: 'Locale / timezone', value: `${user.locale} · ${user.timezone}` },
                    { label: 'Internal notes', value: user.notes_internal || 'No notes yet' },
                  ]}
                />
              )}
            </section>
            <section
              aria-labelledby="recent-heading"
              className="rounded-xl border border-line bg-surface p-4"
            >
              <h2 id="recent-heading" className="mb-3 font-display text-base font-semibold text-fg">
                Recent activity
              </h2>
              <ActivityTab userId={user.id} />
            </section>
          </div>
        </TabsContent>

        <TabsContent value="channels">
          {user.channels.length === 0 ? (
            <EmptyState
              headingLevel="h3"
              title="No channels"
              description="This user hasn't created a channel."
            />
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
              {user.channels.map((channel) => (
                <li
                  key={channel.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-4"
                >
                  <div>
                    <p className="font-medium text-fg">{channel.name}</p>
                    <p className="text-xs text-fg-muted">
                      @{channel.handle} · {channel.plan_key}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={channel.status} />
                    {channel.is_verified ? <StatusPill status="verified" /> : null}
                    <RoleGate minRole="moderator" allow={['moderator', 'super_admin']}>
                      <Link
                        to={`/channels/${channel.id}`}
                        className="text-sm text-primary hover:underline"
                      >
                        Open
                      </Link>
                    </RoleGate>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="purchases">
          <UserPurchasesTab userId={user.id} />
        </TabsContent>
        <TabsContent value="enrollments">
          <UserEnrollmentsTab userId={user.id} />
        </TabsContent>
        <TabsContent value="reports">
          <UserReportsTab userId={user.id} />
        </TabsContent>

        <TabsContent value="activity">
          <ActivityTab userId={user.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
