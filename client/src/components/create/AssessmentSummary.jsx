import { Link } from 'react-router-dom';
import GenerationProgress from './GenerationProgress';

export default function AssessmentSummary({
  selectedRole,
  selectedDifficulty,
  selectedTestType,
  missingHint,
  isValid,
  generating,
  elapsedSeconds,
  error,
  onGenerate,
  onCancel,
}) {
  return (
    <aside
      aria-label="Assessment summary"
      className="hidden lg:block sticky top-[88px] rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-4"
    >
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        Summary
      </h2>

      <dl className="space-y-2.5 text-[13px] border-t border-[var(--border-subtle)] pt-3">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Role</dt>
          <dd
            className={
              selectedRole
                ? 'font-medium text-[var(--text-primary)] text-right'
                : 'text-[var(--text-muted)] text-right'
            }
          >
            {selectedRole ? selectedRole.title : 'Not selected'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Difficulty</dt>
          <dd
            className={
              selectedDifficulty
                ? 'font-medium text-[var(--text-primary)] text-right'
                : 'text-[var(--text-muted)] text-right'
            }
          >
            {selectedDifficulty ? selectedDifficulty.title : 'Not selected'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Test type</dt>
          <dd
            className={
              selectedTestType
                ? 'font-medium text-[var(--text-primary)] text-right'
                : 'text-[var(--text-muted)] text-right'
            }
          >
            {selectedTestType ? selectedTestType.title : 'Not selected'}
          </dd>
        </div>
      </dl>

      {selectedTestType && (
        <dl className="space-y-2 text-xs border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">Total questions</dt>
            <dd className="font-mono-nolig font-medium text-[var(--text-primary)]">
              {selectedTestType.totalQuestions}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">MCQ count</dt>
            <dd className="font-mono-nolig font-medium text-[var(--text-primary)]">
              {selectedTestType.mcqCount}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">DSA count</dt>
            <dd className="font-mono-nolig font-medium text-[var(--text-primary)]">
              {selectedTestType.dsaCount}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">Estimated duration</dt>
            <dd className="font-mono-nolig font-medium text-[var(--text-primary)]">
              ~{selectedTestType.durationMinutes} min
            </dd>
          </div>
        </dl>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 rounded-[var(--radius-control)] border border-[var(--semantic-incorrect-border)] bg-[var(--semantic-incorrect-bg)] text-xs text-[var(--semantic-incorrect-text)] space-y-2"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={onGenerate}
            className="font-medium underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded"
          >
            Retry
          </button>
        </div>
      )}

      <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2.5">
        {generating ? (
          <GenerationProgress elapsedSeconds={elapsedSeconds} onCancel={onCancel} />
        ) : (
          <>
            <button
              type="button"
              disabled={!isValid || generating}
              onClick={onGenerate}
              className="w-full py-2 px-3.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Generate assessment
            </button>

            {!isValid && missingHint && (
              <p className="text-xs text-[var(--text-muted)] text-center">
                {missingHint}
              </p>
            )}

            <div className="text-center">
              <Link
                to="/dashboard"
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded px-1 py-0.5"
              >
                Cancel
              </Link>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
