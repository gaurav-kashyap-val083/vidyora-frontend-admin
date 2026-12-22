import { Toaster as SonnerToaster } from 'sonner';

export function AppToaster() {
  return (
    <SonnerToaster
      position="top-right"
      closeButton
      gap={8}
      duration={5000}
      toastOptions={{
        classNames: {
          toast: 'rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg shadow-pop',
          title: 'text-sm font-medium text-fg',
          description: 'text-xs text-fg-muted',
          closeButton: 'border-line bg-surface text-fg-muted hover:bg-surface-2 hover:text-fg',
          actionButton: 'bg-primary text-white text-xs h-7 px-2 rounded-md',
          cancelButton: 'bg-surface-2 text-fg text-xs h-7 px-2 rounded-md',
        },
      }}
    />
  );
}
