import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { formatCountdown } from '@/lib/utils/formatCountdown';

export interface SessionTimeoutDialogProps {
  open: boolean;
  remainingMs: number;
  onStay: () => void;
  onSignOut: () => void;
  signingOut?: boolean;
}

export function SessionTimeoutDialog({
  open,
  remainingMs,
  onStay,
  onSignOut,
  signingOut,
}: SessionTimeoutDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onStay())}>
      <DialogContent
        size="sm"
        role="alertdialog"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Still there?</DialogTitle>
          <DialogDescription>
            For your security, we sign staff out after a period of inactivity. You will be signed
            out in{' '}
            <span className="font-mono text-[13px] font-semibold text-fg" aria-live="off">
              {formatCountdown(remainingMs)}
            </span>
            .
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" onClick={onSignOut} loading={signingOut}>
            Sign out now
          </Button>
          <Button onClick={onStay}>Stay signed in</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
