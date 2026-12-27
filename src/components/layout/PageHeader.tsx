import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useInRouterContext } from 'react-router-dom';

export interface BreadcrumbSegment {
  label: string;
  to?: string;
}

export function PageHeader({
  screen,
  breadcrumb,
  breadcrumbs,
  title,
  description,
  aside,
}: {
  screen?: string;
  breadcrumb?: string;
  breadcrumbs?: BreadcrumbSegment[];
  title: string;
  description: string;
  aside?: ReactNode;
}) {
  const inRouter = useInRouterContext();
  const segments: BreadcrumbSegment[] = breadcrumbs?.length
    ? breadcrumbs
    : [{ label: 'Admin', to: '/' }, { label: breadcrumb ?? screen ?? title }];

  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-fg-muted">
          {segments.map((segment, index) => (
            <span key={`${segment.label}-${index}`} className="inline-flex items-center gap-1">
              {index > 0 ? (
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-fg-muted/70" />
              ) : null}
              {segment.to && inRouter ? (
                <Link to={segment.to} className="transition-colors hover:text-fg">
                  {segment.label}
                </Link>
              ) : (
                <span className="font-medium text-fg-muted">{segment.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-fg">{title}</h1>
        <p className="mt-1 max-w-3xl text-sm text-fg-muted">{description}</p>
      </div>
      {aside ? <div className="flex shrink-0 items-center gap-2">{aside}</div> : null}
    </div>
  );
}
