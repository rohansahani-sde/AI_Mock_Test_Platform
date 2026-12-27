import FocusHeader from './FocusHeader';

export default function StartPageSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--surface-page)]">
      <FocusHeader />
      <div className="bg-[var(--brand-forest)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          <div className="h-9 w-72 rounded-lg bg-[#F4F1E8]/15 animate-pulse" />
          <div className="grid grid-cols-3 gap-4 border-t border-[#F4F1E8]/15 pt-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-16 rounded bg-[#F4F1E8]/15 animate-pulse" />
                <div className="h-7 w-20 rounded bg-[#F4F1E8]/15 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <main
        className="max-w-5xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 md:grid-cols-12 gap-5"
        aria-busy="true"
        aria-label="Loading assessment instructions"
      >
        <div className="md:col-span-7 space-y-4">
          <div className="h-28 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] animate-pulse" />
          <div className="h-44 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] animate-pulse" />
        </div>
        <div className="md:col-span-5">
          <div className="h-52 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] animate-pulse" />
        </div>
      </main>
    </div>
  );
}
