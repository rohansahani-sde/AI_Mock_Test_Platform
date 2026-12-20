import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function ResumeBanner({ attempt }) {
  if (!attempt) return null;

  return (
    <div
      role="region"
      aria-label="Unfinished assessment"
      className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
    >
      <div className="flex items-center gap-2 text-[13px] text-[var(--text-primary)]">
        <span className="font-medium">{attempt.displayTitle}</span>
        {attempt.minutesLeft && (
          <span className="text-[var(--text-muted)] font-mono-nolig text-xs">
            · {attempt.minutesLeft} min left
          </span>
        )}
      </div>

      <Link
        to={`/test/${attempt.id}`}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded self-start sm:self-auto"
      >
        <span>Resume</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
