import { formatScore } from '../../utils/formatters';

export default function ScoreCell({ score, totalScore, percentage, evaluationStatus, normalizedStatus }) {
  if (normalizedStatus === 'in_progress' || normalizedStatus === 'abandoned') {
    return <span className="text-xs text-[var(--text-muted)] font-mono-nolig">--</span>;
  }

  const formatted = formatScore(score, totalScore, percentage, evaluationStatus);

  if (formatted.percentage === null) {
    return (
      <span
        title="Grading did not complete for this attempt"
        className="text-xs text-[var(--text-secondary)]"
      >
        {formatted.label}
      </span>
    );
  }

  const barColors = {
    green: 'bg-[var(--semantic-correct-text)]',
    amber: 'bg-[var(--semantic-warn-text)]',
    red: 'bg-[var(--semantic-incorrect-text)]',
    neutral: 'bg-[var(--text-muted)]',
  };

  const textColors = {
    green: 'text-[var(--semantic-correct-text)]',
    amber: 'text-[var(--semantic-warn-text)]',
    red: 'text-[var(--semantic-incorrect-text)]',
    neutral: 'text-[var(--text-secondary)]',
  };

  return (
    <div className="min-w-[96px] space-y-1">
      <div className="flex items-baseline gap-1.5 font-mono-nolig text-xs">
        <span className={`font-semibold ${textColors[formatted.band]}`}>
          {formatted.label}
        </span>
        <span className="text-[var(--text-muted)]">({formatted.pointsLabel})</span>
      </div>
      <div className="h-1 w-24 rounded-full bg-[var(--surface-muted)] overflow-hidden">
        <div
          className={`h-full rounded-full ${barColors[formatted.band]}`}
          style={{ width: `${formatted.percentage}%` }}
        />
      </div>
    </div>
  );
}
