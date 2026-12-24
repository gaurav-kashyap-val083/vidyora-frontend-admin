import { useState, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';

const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 500;

interface ConfirmBodyProps {
  confirmLabel: string;
  danger?: boolean;
  requireReason?: boolean;
  pending: boolean;
  error?: string | null;
  children?: ReactNode;
  onConfirm: (reason: string) => void;
}

// Lives inside DialogContent so the reason resets every time the dialog closes.
function ConfirmBody(props: ConfirmBodyProps & { onCancel: () => void }) {
  const [reason, setReason] = useState('');
  const trimmed = reason.trim();
  const invalid = props.requireReason && trimmed.length < MIN_REASON_LENGTH;

  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!invalid && !props.pending) props.onConfirm(trimmed);
      }}
    >
      {props.children}
      {props.requireReason ? (
        <Input
          label="Reason"
          hint="At least 3 characters."
          maxLength={MAX_REASON_LENGTH}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      ) : null}
      {props.error ? <Alert variant="error">{props.error}</Alert> : null}
      <DialogFooter>
        <Button variant="secondary" onClick={props.onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant={props.danger ? 'danger' : 'primary'}
          disabled={invalid}
          loading={props.pending}
        >
          {props.confirmLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  onClose,
  ...body
}: ConfirmBodyProps & {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ConfirmBody {...body} onCancel={onClose} />
      </DialogContent>
    </Dialog>
  );
}
