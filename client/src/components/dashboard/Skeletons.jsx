export function DashboardSkeleton() {
  return (
    <div className="min-h-[calc(100svh-3.5rem)] bg-[var(--surface-page)]" aria-busy="true" aria-label="Loading dashboard">
      <div className="bg-[var(--brand-forest)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="h-9 w-56 rounded-lg bg-[#F4F1E8]/15 animate-pulse" />
            <div className="h-9 w-36 rounded-full bg-[#F4F1E8]/15 animate-pulse" />
          </div>
          <div className="grid grid-cols-2 gap-4 border-t border-[#F4F1E8]/15 pt-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-20 rounded bg-[#F4F1E8]/15 animate-pulse" />
                <div className="h-8 w-16 rounded bg-[#F4F1E8]/15 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4">
          <div className="h-44 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] animate-pulse" />
          <div className="h-44 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] animate-pulse" />
        </div>
        <div className="h-64 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] animate-pulse" />
      </div>
    </div>
  );
}
