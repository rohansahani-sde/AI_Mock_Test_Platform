export function DashboardSkeleton() {
  return (
    <div
      className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="space-y-1.5">
        <div className="h-6 w-28 rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
        <div className="h-4 w-72 rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="h-44 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)]" />
        <div className="h-44 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)]" />
      </div>

      <div className="h-64 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)]" />
    </div>
  );
}
