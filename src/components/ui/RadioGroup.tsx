import { useId } from 'react';

import { cn } from '@/lib/utils/cn';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  legend: string;
  name?: string;
  options: RadioOption[];
  value: string;
  onValueChange: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  /** Card-radio style used for plan and visibility choices. */
  card?: boolean;
  error?: string;
  className?: string;
}

export function RadioGroup({
  legend,
  name,
  options,
  value,
  onValueChange,
  orientation = 'vertical',
  card,
  error,
  className,
}: RadioGroupProps) {
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const errorId = `${groupName}-error`;

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
      className={cn('min-w-0', className)}
    >
      <legend className="mb-1.5 text-xs font-medium text-fg">{legend}</legend>
      <div className={cn('flex gap-2', orientation === 'vertical' ? 'flex-col' : 'flex-wrap')}>
        {options.map((option) => {
          const optionId = `${groupName}-${option.value}`;
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                'flex cursor-pointer items-start gap-2 text-sm text-fg',
                card &&
                  'rounded-xl border border-line bg-surface p-3 transition-colors duration-fast hover:bg-surface-2',
                card && checked && 'border-primary bg-primary-soft ring-1 ring-primary',
                option.disabled && 'cursor-not-allowed opacity-50',
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={groupName}
                value={option.value}
                checked={checked}
                disabled={option.disabled}
                onChange={() => onValueChange(option.value)}
                className="mt-0.5 h-4 w-4 shrink-0 border-line bg-surface text-primary focus:ring-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas max-sm:h-5 max-sm:w-5"
              />
              <span>
                <span className="block">{option.label}</span>
                {option.description ? (
                  <span className="block text-xs text-fg-muted">{option.description}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1 text-xs text-danger-600 dark:text-danger-100">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
