import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';

import { Button } from './Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './Dialog';
import { Input } from './Input';
import { Textarea } from './Textarea';

export const REASON_MIN_LENGTH = 10;
export const REASON_MAX_LENGTH = 500;

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  /** Destructive admin actions use the danger variant (default). */
  variant?: 'danger' | 'primary';
  /** When set, the admin must type this exact text (e.g. a handle or email) to enable confirm. */
  confirmationText?: string;
  /** Every destructive admin action needs a reason for the audit trail. Default true. */
  requireReason?: boolean;
  reasonLabel?: string;
  loading?: boolean;
  /** Server-side failure to show without closing the dialog. */
  errorMessage?: string;
  /** Extra fields (reason code, duration...) rendered above the reason box. */
  children?: ReactNode;
  /** Keeps confirm disabled until the extra fields are valid. */
  confirmDisabled?: boolean;
  onConfirm: (details: { reason: string }) => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  variant = 'danger',
  confirmationText,
  requireReason = true,
  reasonLabel = 'Reason (saved to the audit log)',
  loading,
  errorMessage,
  children,
  confirmDisabled,
  onConfirm,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const errorId = useId();

  useEffect(() => {
    if (!open) {
      setTyped('');
      setReason('');
      setTouched(false);
    }
  }, [open]);

  const trimmedReason = reason.trim();
  const reasonValid = !requireReason || trimmedReason.length >= REASON_MIN_LENGTH;
  const typedValid = !confirmationText || typed === confirmationText;
  const canConfirm = reasonValid && typedValid && !loading && !confirmDisabled;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!canConfirm) return;
    await onConfirm({ reason: trimmedReason });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (loading ? undefined : onOpenChange(next))}>
      <DialogContent size="sm">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          {children}

          {requireReason ? (
            <Textarea
              label={reasonLabel}
              value={reason}
              maxLength={REASON_MAX_LENGTH}
              onChange={(event) => setReason(event.target.value)}
              onBlur={() => setTouched(true)}
              error={
                touched && !reasonValid
                  ? `Add at least ${REASON_MIN_LENGTH} characters so the audit trail makes sense.`
                  : undefined
              }
              hint={`${trimmedReason.length}/${REASON_MAX_LENGTH}`}
              required
            />
          ) : null}

          {confirmationText ? (
            <Input
              label={`Type "${confirmationText}" to confirm`}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              required
            />
          ) : null}

          {errorMessage ? (
            <p id={errorId} role="alert" className="text-xs text-danger-600 dark:text-danger-100">
              {errorMessage}
            </p>
          ) : null}

          <DialogFooter className="mt-2">
            <Button variant="secondary" disabled={loading} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant={variant} loading={loading} disabled={!canConfirm}>
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
