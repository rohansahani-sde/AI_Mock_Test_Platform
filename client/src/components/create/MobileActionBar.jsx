import GenerationProgress from './GenerationProgress';

export default function MobileActionBar({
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
  const summaryLine = [
    selectedRole ? selectedRole.title : 'No role',
    selectedDifficulty ? selectedDifficulty.title : 'No difficulty',
    selectedTestType ? selectedTestType.title : 'No type',
  ].join(' · ');

  return (
    <div
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      role="region"
      aria-label="Assessment action bar"
    >
      {error && (
        <div
          role="alert"
          className="mb-2 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--semantic-incorrect-border)] bg-[var(--semantic-incorrect-bg)] text-xs text-[var(--semantic-incorrect-text)] flex items-center justify-between gap-2"
        >
          <span className="truncate">{error}</span>
          <button
            type="button"
            onClick={onGenerate}
            className="font-medium underline shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {generating ? (
        <GenerationProgress
          elapsedSeconds={elapsedSeconds}
          onCancel={onCancel}
          compact
        />
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--text-primary)] truncate">
              {summaryLine}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] font-mono-nolig">
              {!isValid && missingHint
                ? missingHint
                : `${selectedTestType.totalQuestions} questions · ~${selectedTestType.durationMinutes} min`}
            </div>
          </div>

          <button
            type="button"
            disabled={!isValid || generating}
            onClick={onGenerate}
            className="px-3.5 py-2 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Generate assessment
          </button>
        </div>
      )}
    </div>
  );
}
