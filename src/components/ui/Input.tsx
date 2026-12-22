import { forwardRef, type InputHTMLAttributes, useId } from 'react';

import { cn } from '@/lib/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  /** Visually hide the label while keeping it accessible. */
  hideLabel?: boolean;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, hideLabel, className, containerClassName, id, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const message = error ?? hint;
  const messageId = message ? `${inputId}-message` : undefined;

  return (
    <div className={cn('space-y-1', containerClassName)}>
      <label
        htmlFor={inputId}
        className={cn('block text-xs font-medium text-fg', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        className={cn(
          'block h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg shadow-xs transition-colors duration-fast placeholder:text-fg-muted read-only:bg-surface-2 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60 max-sm:min-h-11',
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
