import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

import { Button } from './Button';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void } | ReactNode;
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

function isActionConfig(
  action: EmptyStateProps['action'],
): action is { label: string; onClick: () => void } {
  return typeof action === 'object' && action !== null && 'label' in action && 'onClick' in action;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  headingLevel: Heading = 'h2',
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-4 py-16 text-center', className)}>
      {icon ? (
        <div aria-hidden="true" className="text-primary">
          {icon}
        </div>
      ) : null}
      <Heading className="max-w-full break-words font-display text-lg font-semibold text-fg">
        {title}
      </Heading>
      {description ? (
        <p className="max-w-md break-words text-sm text-fg-muted">{description}</p>
      ) : null}
      {isActionConfig(action) ? (
        <Button type="button" onClick={action.onClick}>
          {action.label}
        </Button>
      ) : (
        action
      )}
    </div>
  );
}
