import { Link } from 'react-router-dom';

export default function StartActions({
  status,
  durationMinutes,
  starting,
  startError,
  onStart,
}) {
  const isResume = status === 'in_progress';
  const buttonLabel = starting
    ? 'Starting...'
    : isResume
    ? 'Resume assessment'
    : 'Start assessment';

  return (
    <div className="space-y-3 pt-2">
      <div aria-live="polite">
        {startError && (
          <p
            role="alert"
            className="text-xs text-[var(--semantic-incorrect-text)] mb-2"
          >
            {startError}
          </p>
        )}
      </div>

      {/* Desktop inline actions */}
      <div className="hidden sm:flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={starting}
            onClick={onStart}
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {buttonLabel}
          </button>

          <Link
            to="/dashboard"
            className="px-3.5 py-2 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          >
            Back to dashboard
          </Link>
        </div>

        {!isResume && (
          <p className="text-xs text-[var(--text-muted)]">
            {durationMinutes}-min timer starts on click.
          </p>
        )}
      </div>

      {/* Mobile sticky bottom action bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] space-y-1.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={starting}
            onClick={onStart}
            className="flex-1 py-2 px-3.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {buttonLabel}
          </button>
          <Link
            to="/dashboard"
            className="py-2 px-3 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[13px] font-medium text-[var(--text-secondary)]"
          >
            Back
          </Link>
        </div>
        {!isResume && (
          <p className="text-[11px] text-[var(--text-muted)] text-center">
            The {durationMinutes}-minute timer starts when you select Start assessment.
          </p>
        )}
      </div>
    </div>
  );
}
