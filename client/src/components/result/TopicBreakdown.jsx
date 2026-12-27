import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function TopicBreakdown({ topics = [], weakestTopic = null, test = null }) {
  if (!topics || topics.length === 0) return null;

  const practiceParams = new URLSearchParams({
    role: test?.role || '',
    difficulty: test?.difficulty || '',
    testType: test?.testType || '',
  }).toString();

  return (
    <section aria-label="Topic breakdown" className="result-surface p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <h2 className="font-display text-xl text-[var(--text-primary)]">Topic breakdown</h2>
        {weakestTopic && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span>
              Practice next: <strong className="text-[var(--text-primary)]">{weakestTopic.topic}</strong> ({weakestTopic.accuracy}%)
            </span>
            <Link
              to={`/create?${practiceParams}`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--brand-forest)] underline decoration-[var(--brand-orange)] decoration-2 underline-offset-4 hover:text-[var(--brand-forest-soft)]"
            >
              <span>Practice again</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
        {topics.map((item) => {
          const isWeakest = weakestTopic && item.topic === weakestTopic.topic;
          const barColor =
            item.accuracy >= 70
              ? 'bg-[var(--semantic-correct-text)]'
              : item.accuracy >= 40
              ? 'bg-[var(--brand-orange)]'
              : 'bg-[var(--semantic-incorrect-text)]';

          return (
            <div key={item.topic} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className={`font-medium ${isWeakest ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}>
                  {item.topic}
                </span>
                <span className="font-mono-nolig text-[var(--text-secondary)]">
                  {item.correct}/{item.total} ({item.accuracy}%)
                </span>
              </div>
              <div
                className="h-2 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden"
                role="progressbar"
                aria-valuenow={item.accuracy}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${item.topic} accuracy ${item.accuracy}%`}
              >
                <div
                  className={`h-full rounded-full ${barColor}`}
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
