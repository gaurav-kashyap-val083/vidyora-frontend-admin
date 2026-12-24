import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';

import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { ChannelActions } from '@/features/channels/ChannelActions';
import { PlanOverrideCard } from '@/features/channels/PlanOverrideCard';
import { adminPanelApi, type AdminChannelDetail } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

const BYTES_PER_GB = 1024 ** 3;

function ChannelProfile({ channel }: { channel: AdminChannelDetail }) {
  const rows: [string, string | number][] = [
    ['Handle', `@${channel.handle}`],
    ['Owner', channel.owner_display_name],
    ['Plan', channel.plan_key],
    ['Followers', channel.follower_count],
    ['Videos', channel.video_count],
    ['Storage used', `${(channel.storage_used_bytes / BYTES_PER_GB).toFixed(2)} GB`],
    ['Created', formatDateTime(channel.created_at)],
  ];

  return (
    <div className="space-y-4 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <div className="flex gap-2">
        <StatusBadge status={channel.status} />
        {channel.is_verified ? <Badge variant="primary">Verified</Badge> : null}
      </div>
      {channel.description ? <p className="text-sm text-fg">{channel.description}</p> : null}
      <dl className="grid gap-3 sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium text-fg-muted">{label}</dt>
            <dd className="text-sm text-fg">{value}</dd>
          </div>
        ))}
      </dl>
      <ChannelActions channel={channel} />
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
    <div className="space-y-6">
      <Link className="text-sm text-primary hover:underline" to="/channels">
        ← Back to channels
      </Link>
      <PageHeader
        screen="S-36"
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
