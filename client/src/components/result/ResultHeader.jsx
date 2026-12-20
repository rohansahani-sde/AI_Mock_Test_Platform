import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Plus, LayoutGrid } from 'lucide-react';
import ScoreRing from './ScoreRing';

export default function ResultHeader({ test, attempt }) {
  const qualified = (attempt?.percentage ?? 0) >= 60;
  const formattedDate = attempt?.submittedAt
    ? new Date(attempt.submittedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <section
      aria-label="Assessment summary"
      className="result-surface p-5 sm:p-6"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                qualified
                  ? 'bg-[var(--semantic-correct-bg)] border-[var(--semantic-correct-border)] text-[var(--semantic-correct-text)]'
                  : 'bg-[var(--semantic-incorrect-bg)] border-[var(--semantic-incorrect-border)] text-[var(--semantic-incorrect-text)]'
              }`}
            >
              {qualified ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{qualified ? 'Qualified' : 'Not qualified'}</span>
            </span>

            <span className="text-xs font-medium text-slate-600 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
              {test?.difficulty}
            </span>

            {formattedDate && (
              <span className="text-xs text-slate-500">{formattedDate}</span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            {test?.title}
          </h1>

          <p className="text-xs text-slate-500">
            {test?.role} · {test?.testType?.replace('_', ' + ')}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5 shrink-0">
          <ScoreRing
            percentage={attempt?.percentage ?? 0}
            score={attempt?.score ?? 0}
            totalScore={attempt?.totalScore ?? 0}
            qualified={qualified}
          />

          <div className="flex items-center gap-2.5">
            <Link
              to="/create"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-surface)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 transition-colors duration-150"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Assessment</span>
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-surface)] bg-white hover:bg-slate-50 text-slate-700 border border-[var(--border-subtle)] text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] focus-visible:ring-offset-2 transition-colors"
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
