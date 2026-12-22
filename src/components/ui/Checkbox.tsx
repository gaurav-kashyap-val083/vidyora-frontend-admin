import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  indeterminate?: boolean;
  hideLabel?: boolean;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, indeterminate, hideLabel, className, containerClassName, id, ...props },
  forwardedRef,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const innerRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  return (
    <div className={cn('flex items-start gap-2', containerClassName)}>
      <input
        ref={(node) => {
          innerRef.current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        id={inputId}
        type="checkbox"
        aria-describedby={description ? `${inputId}-description` : undefined}
        className={cn(
          'mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-md border-line bg-surface text-primary shadow-xs focus:ring-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 max-sm:h-5 max-sm:w-5',
          className,
        )}
        {...props}
      />
      <div className={cn(hideLabel && 'sr-only')}>
        <label htmlFor={inputId} className="cursor-pointer text-sm text-fg">
          {label}
        </label>
        {description ? (
          <p id={`${inputId}-description`} className="text-xs text-fg-muted">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
});
