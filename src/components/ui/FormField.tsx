import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export interface FormFieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  'aria-required'?: true;
}

export interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Spread the supplied props on the control so label, hint and error are announced. */
  children: (control: FormFieldControlProps) => ReactNode;
}

/** Label + hint + error wrapper for controls that do not carry their own (e.g. DateRangePicker). */
export function FormField({ label, hint, error, required, className, children }: FormFieldProps) {
  const id = useId();
  const message = error ?? hint;
  const messageId = message ? `${id}-message` : undefined;

  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={id} className="block text-xs font-medium text-fg">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-danger-600">
            *
          </span>
        ) : null}
      </label>
      {children({
        id,
        'aria-describedby': messageId,
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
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
}
