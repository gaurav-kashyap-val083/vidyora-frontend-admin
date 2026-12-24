import type { ReactNode } from 'react';

export function PageHeader({
  screen,
  title,
  description,
  aside,
}: {
  screen: string;
  title: string;
  description: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fg-muted">{screen}</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-fg">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-fg-muted">{description}</p>
      </div>
      {aside}
    </div>
  );
}
