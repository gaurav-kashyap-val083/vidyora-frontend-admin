import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { SelectField } from '@/components/layout/FormFields';
import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { CaseActionDialog } from '@/features/moderation/CaseActionDialog';
import { adminPanelApi, type ModerationCase } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

function CaseRow({
  item,
  canWrite,
  claiming,
  onClaim,
  onResolve,
}: {
  item: ModerationCase;
  canWrite: boolean;
  claiming: boolean;
  onClaim: () => void;
  onResolve: () => void;
}) {
  return (
    <TableRow>
      <TableCell>
        <div className="font-medium text-fg">{item.target_type}</div>
        <div className="text-xs text-fg-muted">{item.target_id}</div>
      </TableCell>
      <TableCell>{item.severity}</TableCell>
      <TableCell>{item.report_count}</TableCell>
      <TableCell>
        <StatusBadge status={item.status} />
      </TableCell>
      <TableCell>{formatDateTime(item.created_at)}</TableCell>
      <TableCell className="space-x-2 whitespace-nowrap">
        {canWrite && item.status === 'open' ? (
          <Button size="sm" variant="secondary" disabled={claiming} onClick={onClaim}>
            Claim
          </Button>
        ) : null}
        {canWrite && item.status !== 'resolved' ? (
          <Button size="sm" onClick={onResolve}>
            Take action
          </Button>
        ) : null}
      </TableCell>
    </TableRow>
  );
}

export function ModerationPage() {
  const { data: me } = useAdminMe();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ModerationCase | null>(null);
  const cases = useQuery({
    queryKey: ['admin', 'moderation', status, page],
    queryFn: ({ signal }) =>
      adminPanelApi.listModerationCases({ status, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });
  const claim = useMutation({
    mutationFn: (caseId: string) => adminPanelApi.claimCase(caseId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'moderation'] }),
  });
  const error = getErrorMessage(cases.error ?? claim.error);

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-37"
        title="Moderation queue"
        description="Claim reported content and resolve cases. Highest severity appears first."
      />
      <SelectField
        label="Status"
        className="w-48"
        value={status}
        onChange={(event) => {
          setStatus(event.target.value);
          setPage(1);
        }}
      >
        <option value="open">Open</option>
        <option value="in_review">In review</option>
        <option value="resolved">Resolved</option>
        <option value="">All</option>
      </SelectField>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {cases.isPending ? <p className="text-sm text-fg-muted">Loading cases...</p> : null}
      {cases.data ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Target</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Reports</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Opened</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.data.items.length === 0 ? (
              <TableEmpty
                colSpan={6}
                title="No moderation cases"
                description={
                  status
                    ? `No cases with status “${status.replace('_', ' ')}”. Try “All” or another filter.`
                    : 'No moderation cases exist yet. Cases are created when learners submit content reports.'
                }
              />
            ) : null}
            {cases.data.items.map((item) => (
              <CaseRow
                key={item.id}
                item={item}
                canWrite={hasStaffPermission(me, 'moderation.write')}
                claiming={claim.isPending}
                onClaim={() => claim.mutate(item.id)}
                onResolve={() => setSelected(item)}
              />
            ))}
          </TableBody>
        </Table>
      ) : null}
      <PaginationBar meta={cases.data?.meta} onPageChange={setPage} />
      {selected ? (
        <CaseActionDialog moderationCase={selected} onClose={() => setSelected(null)} />
      ) : null}
    </div>
  );
}
