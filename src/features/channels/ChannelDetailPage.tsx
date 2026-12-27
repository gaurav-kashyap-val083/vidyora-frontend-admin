import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { Avatar } from '@/components/layout/Avatar';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { ChannelActions } from '@/features/channels/ChannelActions';
import { PlanOverrideCard } from '@/features/channels/PlanOverrideCard';
import { adminPanelApi, type AdminChannelDetail } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { formatBytes, formatDateTime, getErrorMessage } from '@/lib/utils/format';

function ChannelProfile({ channel }: { channel: AdminChannelDetail }) {
  const rows: [string, string | number][] = [
    ['Handle', `@${channel.handle}`],
    ['Owner', channel.owner_display_name],
    ['Plan', channel.plan_key],
    ['Followers', channel.follower_count.toLocaleString('en-IN')],
    ['Videos', channel.video_count.toLocaleString('en-IN')],
    ['Storage used', formatBytes(channel.storage_used_bytes)],
    ['Created', formatDateTime(channel.created_at)],
  ];

  return (
    <div className="space-y-5 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <Avatar name={channel.name} />
          <div>
            <p className="font-semibold text-fg">{channel.name}</p>
            <p className="text-xs text-fg-muted">@{channel.handle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={channel.status} />
          {channel.is_verified ? <Badge variant="primary">Verified</Badge> : null}
        </div>
      </div>

      {channel.description ? <p className="text-sm text-fg">{channel.description}</p> : null}

      <dl className="grid gap-4 sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium text-fg-muted">{label}</dt>
            <dd className="mt-0.5 text-sm text-fg">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="border-t border-line pt-4">
        <ChannelActions channel={channel} />
      </div>
    </div>
  );
}

export function ChannelDetailPage() {
  const { channelId = '' } = useParams();
  const { data: me } = useAdminMe();
  const channelQuery = useQuery({
    queryKey: ['admin', 'channels', 'detail', channelId],
    queryFn: ({ signal }) => adminPanelApi.getChannel(channelId, signal),
  });
  const error = getErrorMessage(channelQuery.error);
  const channel = channelQuery.data;

  return (
    <div className="space-y-5">
      <Link
        className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted transition hover:text-primary"
        to="/channels"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
        <span>Back to channels</span>
      </Link>
      <PageHeader
        breadcrumbs={[
          { label: 'Admin', to: '/' },
          { label: 'Channels', to: '/channels' },
          { label: channel?.name ?? 'Channel detail' },
        ]}
        title={channel?.name ?? 'Channel detail'}
        description="Verification, suspension, and plan management."
      />
      {error ? <Alert variant="error">{error}</Alert> : null}
      {channelQuery.isPending ? <p className="text-sm text-fg-muted">Loading channel...</p> : null}
      {channel ? <ChannelProfile channel={channel} /> : null}
      {channel && hasStaffPermission(me, 'channels.plan_override') ? (
        <PlanOverrideCard channel={channel} />
      ) : null}
    </div>
  );
}
