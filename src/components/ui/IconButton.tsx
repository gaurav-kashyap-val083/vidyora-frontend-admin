import { forwardRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

import { Button, type ButtonProps } from './Button';
import { Tooltip } from './Tooltip';

export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'aria-label'> {
  /** Required: names the control for assistive tech and is shown as the tooltip. */
  label: string;
  icon: ReactNode;
}

const square = { sm: 'w-8 px-0', md: 'w-9 px-0', lg: 'w-10 px-0' } as const;

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = 'ghost', size = 'md', className, ...props },
  ref,
) {
  return (
    <Tooltip label={label}>
      <Button
        ref={ref}
        aria-label={label}
        variant={variant}
        size={size}
        className={cn(square[size ?? 'md'], className)}
        {...props}
      >
        {icon}
      </Button>
    </Tooltip>
  );
});
