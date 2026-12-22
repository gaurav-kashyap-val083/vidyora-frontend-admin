import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { ApiErrorState } from '@/components/data/ApiErrorState';
import { KeyValueList } from '@/components/data/KeyValueList';
import { Timeline, type TimelineItem } from '@/components/data/Timeline';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime, titleCase } from '@/lib/admin/format';
import {
  useCaseDetail,
  type CaseDetail,
  type TargetPreview,
} from '@/lib/api/endpoints/adminModeration';

import { CASE_ACTION_LABEL } from './caseActions';

function Thumbnail({ url, label }: { url: string; label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        role="img"
        aria-label={`No thumbnail for ${label}`}
        className="flex h-24 w-40 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-fg-muted"
      >
        <ImageOff aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={`Thumbnail of ${label}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-24 w-40 shrink-0 rounded-lg bg-surface-2 object-cover"
    />
  );
}

function refLink(kind: 'channel' | 'video' | 'course', ref: NonNullable<TargetPreview['channel']>) {
  if (kind === 'channel') {
    return (
      <Link to={`/channels/${ref.id}`} className="text-primary hover:underline">
        {ref.label}
        {ref.handle ? ` (@${ref.handle})` : ''}
      </Link>
    );
  }
  return <span>{ref.label}</span>;
}

function TargetPreviewCard({ target }: { target: TargetPreview }) {
  if (!target.available) {
    return (
      <p className="rounded-lg border border-line bg-surface-2 p-3 text-sm text-fg-muted">
        This {target.target_type} is no longer available, so there is nothing to preview.
      </p>
    );
  }
  const label = target.title ?? target.handle ?? titleCase(target.target_type);
  const items = [
    target.status ? { label: 'Status', value: <StatusPill status={target.status} /> } : null,
    target.moderation_state
      ? { label: 'Moderation', value: <StatusPill status={target.moderation_state} /> }
      : null,
    target.handle ? { label: 'Handle', value: `@${target.handle}`, mono: true } : null,
    target.channel ? { label: 'Channel', value: refLink('channel', target.channel) } : null,
    target.video ? { label: 'Video', value: refLink('video', target.video) } : null,
    target.course ? { label: 'Course', value: refLink('course', target.course) } : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        {target.thumbnail_url ? <Thumbnail url={target.thumbnail_url} label={label} /> : null}
        <div className="min-w-0 flex-1">
          {target.title ? <p className="font-medium text-fg">{target.title}</p> : null}
          {target.text ? (
            <blockquote className="mt-1 whitespace-pre-wrap break-words border-l-2 border-line pl-3 text-sm text-fg-muted">
              {target.text}
            </blockquote>
          ) : null}
        </div>
      </div>
      {items.length > 0 ? <KeyValueList items={items} columns={2} /> : null}
    </div>
  );
}

function Sections({ detail }: { detail: CaseDetail }) {
  const history: TimelineItem[] = detail.actions.map((entry) => ({
    id: entry.id,
    title: CASE_ACTION_LABEL[entry.action] ?? titleCase(entry.action),
    description: `${titleCase(entry.reason_code)}${entry.note ? `: ${entry.note}` : ''}`,
    at: entry.created_at,
    actor: entry.actor_id,
    tone: 'info',
  }));

  return (
    <>
      <section aria-labelledby="case-preview">
        <h3 id="case-preview" className="mb-2 text-sm font-semibold text-fg">
          Reported content
        </h3>
        <TargetPreviewCard target={detail.target} />
      </section>

      <section aria-labelledby="case-reports">
        <h3 id="case-reports" className="mb-2 text-sm font-semibold text-fg">
          Reports ({detail.reports.length})
        </h3>
        {detail.reports.length === 0 ? (
          <p className="text-sm text-fg-muted">No individual reports are attached to this case.</p>
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line">
            {detail.reports.map((report) => (
              <li key={report.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 p-3">
                <span className="text-sm font-medium text-fg">{titleCase(report.reason)}</span>
                <span className="text-xs text-fg-muted">
                  <span className="font-mono text-[13px]">
                    Reporter {report.reporter_id.slice(0, 8)}
                  </span>
                  {' · '}
                  {formatDateTime(report.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="case-history">
        <h3 id="case-history" className="mb-2 text-sm font-semibold text-fg">
          Action history
        </h3>
        {history.length === 0 ? (
          <p className="text-sm text-fg-muted">No actions taken on this case yet.</p>
        ) : (
          <Timeline items={history} label="Case action history" />
        )}
      </section>
    </>
  );
}

/** Case detail (GET /admin/moderation/cases/{id}) inside the case drawer. */
export function CaseDetailSections({ caseId }: { caseId: string }) {
  const query = useCaseDetail(caseId);

  if (query.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading case details" className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }
  if (query.error) {
    return (
      <ApiErrorState
        error={query.error}
        title="Couldn't load the case details"
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  }
  return <Sections detail={query.data} />;
}
