import { Megaphone } from 'lucide-react';

import { StatusBadge } from '@/components/layout/StatusBadge';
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
import { audienceLabel } from '@/features/announcements/announcementAudience';
import type { Announcement } from '@/lib/api/endpoints/adminPanel';
import { formatDateTime } from '@/lib/utils/format';

export function AnnouncementsTable({
  items,
  dense = false,
  canWrite = false,
  onCreateNew,
  onSend,
}: {
  items: Announcement[];
  dense?: boolean;
  canWrite?: boolean;
  onCreateNew?: () => void;
  onSend: (item: Announcement) => void;
}) {
  return (
    <Table dense={dense}>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Channel</TableHead>
          <TableHead>Audience</TableHead>
          <TableHead>Scheduled</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.length === 0 ? (
          <TableEmpty
            colSpan={6}
            icon={<Megaphone className="h-6 w-6" />}
            title="No announcements here yet"
            description="Write the first one to reach your creators or learners."
            action={
              canWrite && onCreateNew ? (
                <Button onClick={onCreateNew}>New announcement</Button>
              ) : undefined
            }
          />
        ) : null}
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <div className="font-medium text-fg">{item.title}</div>
              <div className="line-clamp-2 max-w-md text-xs text-fg-muted">{item.body}</div>
            </TableCell>
            <TableCell className="capitalize text-fg-muted">{item.delivery}</TableCell>
            <TableCell className="text-fg-muted">{audienceLabel(item.audience)}</TableCell>
            <TableCell className="whitespace-nowrap text-fg-muted">
              {formatDateTime(item.sent_at ?? item.scheduled_at)}
            </TableCell>
            <TableCell>
              <StatusBadge status={item.status} />
            </TableCell>
            <TableCell className="text-right">
              {canWrite && item.status !== 'sent' ? (
                <Button size="sm" variant="secondary" onClick={() => onSend(item)}>
                  Send
                </Button>
              ) : null}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
