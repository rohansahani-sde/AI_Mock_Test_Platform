import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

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
    <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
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

      {/* Desktop stacked actions */}
      <div className="hidden sm:flex flex-col gap-2.5">
        <button
          type="button"
          disabled={starting}
          onClick={onStart}
          className="w-full py-2.5 px-4 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{buttonLabel}</span>
          {!starting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>

        {!isResume && (
          <p className="text-xs text-[var(--text-muted)] text-center">
            The {durationMinutes}-minute timer starts when you click Start.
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
            className="flex-1 py-2.5 px-4 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-sm font-bold transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {buttonLabel}
          </button>
          <Link
            to="/dashboard"
            className="py-2.5 px-3.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[13px] font-medium text-[var(--text-secondary)]"
          >
            Back
          </Link>
        </div>
        {!isResume && (
          <p className="text-[11px] text-[var(--text-muted)] text-center">
            The {durationMinutes}-minute timer starts when you tap Start.
          </p>
        )}
      </div>
    </div>
  );
}
