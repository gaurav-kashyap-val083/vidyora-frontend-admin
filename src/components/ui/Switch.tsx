import * as SwitchPrimitive from '@radix-ui/react-switch';
import { useId, type ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils/cn';

export interface SwitchProps extends Omit<
  ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>,
  'children'
> {
  label: string;
  description?: string;
}

export function Switch({ label, description, className, id, ...props }: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={switchId} className="cursor-pointer text-sm text-fg">
          {label}
        </label>
        {description ? (
          <p id={`${switchId}-description`} className="text-xs text-fg-muted">
            {description}
          </p>
        ) : null}
      </div>
      <SwitchPrimitive.Root
        id={switchId}
        aria-describedby={description ? `${switchId}-description` : undefined}
        className={cn(
          'inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-line transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary',
          className,
        )}
        {...props}
      >
        <SwitchPrimitive.Thumb className="pointer-events-none block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform duration-fast data-[state=checked]:translate-x-5" />
      </SwitchPrimitive.Root>
    </div>
  );
}
