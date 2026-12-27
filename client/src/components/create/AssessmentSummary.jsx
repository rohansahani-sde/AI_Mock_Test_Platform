import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
      className="hidden lg:block sticky top-[72px] rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-4"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-xl text-[var(--text-primary)]">
          Summary
        </h2>
        {selectedTestType && (
          <span className="font-mono-nolig text-xs text-[var(--text-secondary)]">
            ~{selectedTestType.durationMinutes} min
          </span>
        )}
      </div>

      <dl className="space-y-2.5 text-[13px] border-t border-[var(--border-subtle)] pt-3">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Role</dt>
          <dd
            className={
              selectedRole
                ? 'font-semibold text-[var(--text-primary)] text-right'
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
                ? 'font-semibold text-[var(--text-primary)] text-right'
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
                ? 'font-semibold text-[var(--text-primary)] text-right'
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
            <dd className="font-mono-nolig font-semibold text-[var(--text-primary)]">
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
        </dl>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 rounded-[var(--radius-control)] border border-[var(--semantic-incorrect-border)] bg-[var(--semantic-incorrect-bg)] text-xs text-[var(--semantic-incorrect-text)] space-y-1.5"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={onGenerate}
            className="font-semibold underline cursor-pointer rounded"
          >
            Retry
          </button>
        </div>
      )}

      <div className="border-t border-[var(--border-subtle)] pt-3.5 space-y-2.5">
        {generating ? (
          <GenerationProgress elapsedSeconds={elapsedSeconds} onCancel={onCancel} />
        ) : (
          <>
            <button
              type="button"
              disabled={!isValid || generating}
              onClick={onGenerate}
              className="w-full py-2.5 px-4 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Start assessment</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {!isValid && missingHint && (
              <p className="text-xs text-[var(--text-muted)] text-center">
                {missingHint}
              </p>
            )}

            <div className="text-center">
              <Link
                to="/dashboard"
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 rounded px-1 py-0.5"
              >
                Back to dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
