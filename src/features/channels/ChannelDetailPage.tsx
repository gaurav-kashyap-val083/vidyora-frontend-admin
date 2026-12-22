import { Link, useParams } from 'react-router-dom';

import { ApiErrorState } from '@/components/data/ApiErrorState';
import { KeyValueList } from '@/components/data/KeyValueList';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatBytes, formatDate, formatNumber, titleCase } from '@/lib/admin/format';
import { useAdminChannel } from '@/lib/api/endpoints/adminChannels';

import { ChannelActions } from './ChannelActions';

export function ChannelDetailPage() {
  const { id = '' } = useParams();
  const query = useAdminChannel(id);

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
        <PageHeader title="Channel" />
        <ApiErrorState
          error={query.error}
          title="Couldn't load this channel"
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
        <Link to="/channels" className="text-sm text-primary hover:underline">
          Back to channels
        </Link>
      </div>
    );
  }

  const channel = query.data;
  const subscription = channel.subscription;

  return (
    <div className="space-y-6">
      <PageHeader
        title={channel.name}
        description={`@${channel.handle} · created ${formatDate(channel.created_at)}`}
        actions={<ChannelActions channel={channel} layout="buttons" />}
      />
      {channel.status === 'suspended' ? (
        <Alert variant="warning" title="Suspended">
          Everything on this channel is unpublished until a moderator restores it.
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="channel-summary"
          className="rounded-xl border border-line bg-surface p-4"
        >
          <h2 id="channel-summary" className="mb-3 font-display text-base font-semibold text-fg">
            Summary
          </h2>
          <KeyValueList
            items={[
              {
                label: 'Status',
                value: (
                  <span className="flex gap-1">
                    <StatusPill status={channel.status} />
                    {channel.is_verified ? <StatusPill status="verified" /> : null}
                  </span>
                ),
              },
              {
                label: 'Owner',
                value: (
                  <Link className="text-primary hover:underline" to={`/users/${channel.owner_id}`}>
                    {channel.owner_email} (@{channel.owner_handle})
                  </Link>
                ),
              },
              { label: 'Followers', value: formatNumber(channel.follower_count) },
              { label: 'Videos', value: formatNumber(channel.video_count) },
              { label: 'Storage used', value: formatBytes(channel.storage_used_bytes) },
              { label: 'Description', value: channel.description || 'No description' },
            ]}
          />
        </section>

        <section
          aria-labelledby="channel-plan"
          className="rounded-xl border border-line bg-surface p-4"
        >
          <h2 id="channel-plan" className="mb-3 font-display text-base font-semibold text-fg">
            Plan and subscription
          </h2>
          <KeyValueList
            items={[
              { label: 'Plan', value: channel.plan_key },
              {
                label: 'Subscription',
                value: subscription ? (
                  <span className="flex flex-wrap items-center gap-2">
                    <StatusPill status={subscription.status} />
                    {subscription.is_override ? (
                      <span className="text-xs text-fg-muted">Complimentary plan</span>
                    ) : null}
                    <span className="text-xs text-fg-muted">
                      renews {formatDate(subscription.current_period_end)}
                    </span>
                  </span>
                ) : (
                  'No active subscription'
                ),
              },
            ]}
          />
        </section>

        <section
          aria-labelledby="channel-team"
          className="rounded-xl border border-line bg-surface p-4"
        >
          <h2 id="channel-team" className="mb-3 font-display text-base font-semibold text-fg">
            Team
          </h2>
          {channel.team.length === 0 ? (
            <p className="text-sm text-fg-muted">Only the owner works on this channel.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {channel.team.map((member) => (
                <li key={member.user_id} className="flex items-center justify-between gap-2 py-2">
                  <Link
                    className="font-mono text-xs text-primary hover:underline"
                    to={`/users/${member.user_id}`}
                  >
                    {member.user_id}
                  </Link>
                  <span className="text-fg-muted">
                    {titleCase(member.role)} · {titleCase(member.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="channel-strikes"
          className="rounded-xl border border-line bg-surface p-4"
        >
          <h2 id="channel-strikes" className="mb-3 font-display text-base font-semibold text-fg">
            Active strikes ({channel.active_strikes.length})
          </h2>
          {channel.active_strikes.length === 0 ? (
            <EmptyState
              headingLevel="h3"
              title="No active strikes"
              description="Strikes expire on their own after the review period."
            />
          ) : (
            <ul className="divide-y divide-line text-sm">
              {channel.active_strikes.map((strike) => (
                <li
                  key={strike.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span className="text-fg">{titleCase(strike.reason_code)}</span>
                  <span className="text-xs text-fg-muted">
                    {formatDate(strike.created_at)} → expires {formatDate(strike.expires_at)}
                    {strike.appealed ? ' · appealed' : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
