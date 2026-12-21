interface Props {
  title: string;
  screen?: string;
  description: string;
}

export function AdminPagePlaceholder({ title, screen, description }: Props) {
  return (
    <div className="space-y-4">
      <div>
        {screen ? (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fg-muted">
            {screen}
          </p>
        ) : null}
        <h1 className="mt-2 font-display text-2xl font-bold text-fg">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">{description}</p>
      </div>
      <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-sm text-fg-muted">
        This section is part of the admin shell and will be implemented in its dedicated task.
      </div>
    </div>
  );
}
