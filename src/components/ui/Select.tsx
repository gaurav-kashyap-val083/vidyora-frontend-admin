import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { useContext, useId, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

import { OverlayContainer } from './overlayContainer';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
  hideLabel?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

export function Select({
  label,
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder = 'Select an option',
  error,
  hint,
  hideLabel,
  disabled,
  name,
  id,
  className,
}: SelectProps) {
  const container = useContext(OverlayContainer);
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const labelId = `${triggerId}-label`;
  const messageId = `${triggerId}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('space-y-1', className)}>
      <label
        id={labelId}
        htmlFor={triggerId}
        className={cn('block text-xs font-medium text-fg', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name}
      >
        <SelectPrimitive.Trigger
          id={triggerId}
          aria-labelledby={labelId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-sm text-fg shadow-xs transition-colors duration-fast hover:border-ink-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-fg-muted dark:hover:border-ink-600 max-sm:min-h-11',
            error && 'border-danger-600 focus-visible:ring-danger-500',
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-fg-muted"
              strokeWidth={1.75}
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal container={container}>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="z-dropdown max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-line bg-surface shadow-pop"
          >
            <SelectPrimitive.Viewport className="p-1">
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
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

function SelectItem({
  children,
  className,
  ...props
}: SelectPrimitive.SelectItemProps & { children: ReactNode }) {
  return (
    <SelectPrimitive.Item
      className={cn(
        'relative flex h-9 cursor-pointer select-none items-center rounded-md pl-8 pr-2 text-sm text-fg outline-none data-[disabled]:pointer-events-none data-[highlighted]:bg-surface-2 data-[disabled]:opacity-50 max-sm:min-h-11',
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 inline-flex h-4 w-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check aria-hidden="true" className="h-4 w-4 text-primary" strokeWidth={1.75} />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}
