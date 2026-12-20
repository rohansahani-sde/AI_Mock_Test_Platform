export default function GenerationProgress({ elapsedSeconds, onCancel, compact = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={compact ? 'space-y-1.5 w-full' : 'space-y-2.5'}
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--text-primary)]">
          Generating questions...
        </span>
        <span className="font-mono-nolig text-[var(--text-muted)]">
          {elapsedSeconds}s
        </span>
      </div>

      <div className="h-1 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent-primary)] rounded-full transition-[width] duration-150"
          style={{ width: `${Math.min(92, 18 + elapsedSeconds * 3)}%` }}
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded px-1 py-0.5"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
