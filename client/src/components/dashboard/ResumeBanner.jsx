import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function ResumeBanner({ attempt }) {
  if (!attempt) return null;

  return (
    <div
      role="region"
      aria-label="Unfinished assessment"
      className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] border-l-4 border-l-[var(--brand-orange)] bg-[var(--surface-card)] px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div className="space-y-0.5 min-w-0">
        <p className="text-xs font-medium text-[var(--text-muted)]">Unfinished assessment</p>
        <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-primary)]">
          <span className="font-semibold">{attempt.displayTitle}</span>
          {attempt.minutesLeft && (
            <span className="text-[var(--text-secondary)] font-mono-nolig text-xs">
              · {attempt.minutesLeft} min left
            </span>
          )}
        </div>
      </div>

      <Link
        to={`/test/${attempt.id}`}
        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] px-4 py-1.5 text-[13px] font-bold text-[var(--brand-forest)] transition-colors duration-150 self-start sm:self-auto shrink-0"
      >
        <span>Resume</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
