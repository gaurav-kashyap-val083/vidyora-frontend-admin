export function OverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fg-muted">S-33</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-fg">Platform overview</h1>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          The admin shell is ready. Overview KPIs, charts, and operational widgets will be added by
          the admin overview task.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {['Total users', 'Active creators', 'MRR', 'Watch hours (7d)'].map((label) => (
          <div key={label} className="rounded-xl border border-line bg-surface p-4 shadow-xs">
            <p className="text-sm font-medium text-fg-muted">{label}</p>
            <p className="mt-3 text-2xl font-semibold text-fg">—</p>
            <p className="mt-2 text-xs text-fg-muted">Available in admin overview.</p>
          </div>
        ))}
      </div>
    </div>
  );
}
