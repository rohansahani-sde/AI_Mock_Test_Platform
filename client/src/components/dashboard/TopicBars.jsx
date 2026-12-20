export default function TopicBars({ topics = [] }) {
  if (topics.length === 0) {
    return (
      <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 flex flex-col justify-between min-h-[168px]">
        <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Topic accuracy</h2>
        <p className="text-[13px] text-[var(--text-muted)] my-auto">
          Topic strengths and weaknesses appear after 3 evaluated assessments.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 space-y-3">
      <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Topic accuracy</h2>

      <div className="space-y-2.5">
        {topics.map((item) => {
          const barColor =
            item.accuracy > 70
              ? 'bg-[var(--semantic-correct-text)]'
              : item.accuracy >= 40
              ? 'bg-[var(--semantic-warn-text)]'
              : 'bg-[var(--semantic-incorrect-text)]';

          return (
            <div key={item.topic} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-primary)] font-medium truncate pr-2">
                  {item.topic}
                </span>
                <span className="font-mono-nolig text-[var(--text-secondary)] shrink-0">
                  {item.accuracy}%
                </span>
              </div>
              <div
                className="h-1.5 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden"
                role="progressbar"
                aria-valuenow={item.accuracy}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${item.topic} ${item.accuracy}%`}
              >
                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${item.accuracy}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
