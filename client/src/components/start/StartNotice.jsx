export default function StartNotice({ status, minutesRemaining, answeredCount, totalQuestions }) {
  if (status === 'in_progress') {
    return (
      <div
        role="status"
        className="border-l-2 border-[var(--semantic-warn-text)] pl-3 py-1 text-[13px] text-[var(--text-primary)]"
      >
        In progress: <span className="font-mono-nolig font-medium">{minutesRemaining} min left</span> ·{' '}
        <span className="font-mono-nolig font-medium">
          {answeredCount} of {totalQuestions}
        </span>{' '}
        answered.
      </div>
    );
  }

  return (
    <div className="border-l-2 border-[var(--semantic-warn-text)] pl-3 py-1 text-[13px] text-[var(--text-secondary)]">
      Once started, the timer cannot be paused.
    </div>
  );
}
