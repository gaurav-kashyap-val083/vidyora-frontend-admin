import { cn } from '@/lib/utils/cn';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-6 overflow-x-auto border-b border-line text-sm',
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative -mb-px shrink-0 whitespace-nowrap border-b-2 pb-2.5 pt-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active
                ? 'border-primary text-primary'
                : 'border-transparent text-fg-muted hover:text-fg',
            )}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined ? (
              <span className="ml-1.5 text-xs text-fg-muted">({tab.count})</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
