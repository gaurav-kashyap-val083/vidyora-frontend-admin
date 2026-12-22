import { forwardRef, type TextareaHTMLAttributes, useId } from 'react';

import { cn } from '@/lib/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  hideLabel?: boolean;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, hideLabel, className, containerClassName, id, rows = 3, ...props },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const message = error ?? hint;
  const messageId = message ? `${fieldId}-message` : undefined;

  return (
    <div className={cn('space-y-1', containerClassName)}>
      <label
        htmlFor={fieldId}
        className={cn('block text-xs font-medium text-fg', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        className={cn(
          'block w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg shadow-xs transition-colors duration-fast placeholder:text-fg-muted read-only:bg-surface-2 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60',
          error
            ? 'border-danger-600 focus-visible:ring-danger-500'
            : 'hover:border-ink-300 dark:hover:border-ink-600',
          className,
        )}
        {...props}
      />
      {message ? (
        <p
          id={messageId}
          className={cn(
            'text-xs leading-4',
            error ? 'text-danger-600 dark:text-danger-100' : 'text-fg-muted',
          )}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
});
