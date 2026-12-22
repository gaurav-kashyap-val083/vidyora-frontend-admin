import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        neutral: 'border-line bg-surface-2 text-fg',
        primary: 'border-primary/20 bg-primary-soft text-primary',
        accent:
          'border-ember-600/30 bg-ember-100 text-ember-800 dark:bg-ember-700/20 dark:text-ember-100',
        success:
          'border-success-500/30 bg-success-50 text-success-700 dark:bg-success-700/20 dark:text-success-100',
        warning:
          'border-warning-500/30 bg-warning-50 text-warning-700 dark:bg-warning-700/20 dark:text-warning-100',
        danger:
          'border-danger-500/30 bg-danger-50 text-danger-700 dark:bg-danger-700/20 dark:text-danger-100',
        info: 'border-info-500/30 bg-info-50 text-info-700 dark:bg-info-700/20 dark:text-info-100',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
