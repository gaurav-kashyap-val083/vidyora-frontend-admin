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
import type { Announcement } from '@/lib/api/endpoints/adminPanel';
import { formatDateTime } from '@/lib/utils/format';

export function AnnouncementsTable({
  items,
  onSend,
}: {
  items: Announcement[];
  onSend: (item: Announcement) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Delivery</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Sent</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.length === 0 ? <TableEmpty colSpan={5} title="No announcements yet" /> : null}
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <div className="font-medium text-fg">{item.title}</div>
              <div className="line-clamp-2 max-w-md text-xs text-fg-muted">{item.body}</div>
            </TableCell>
            <TableCell>{item.delivery}</TableCell>
            <TableCell>
              <StatusBadge status={item.status} />
            </TableCell>
            <TableCell>{formatDateTime(item.sent_at)}</TableCell>
            <TableCell>
              {item.status !== 'sent' ? (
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
