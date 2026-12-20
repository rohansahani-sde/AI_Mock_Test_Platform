import FocusHeader from './FocusHeader';

export default function StartPageSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--surface-canvas)]">
      <FocusHeader />
      <main
        className="max-w-[680px] mx-auto px-4 sm:px-6 py-6 space-y-5"
        aria-busy="true"
        aria-label="Loading assessment instructions"
      >
        <div className="space-y-1.5 pb-4 border-b border-[var(--border-subtle)]">
          <div className="h-6 w-64 rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
          <div className="h-4 w-28 rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
        </div>

        <div className="space-y-3 py-2 border-b border-[var(--border-subtle)]">
          <div className="h-4 w-full rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
          <div className="h-4 w-full rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
          <div className="h-4 w-full rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
        </div>

        <div className="h-24 w-full rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)]" />
        <div className="h-32 w-full rounded-[var(--radius-control)] bg-[var(--surface-muted)]" />
      </main>
    </div>
  );
}
