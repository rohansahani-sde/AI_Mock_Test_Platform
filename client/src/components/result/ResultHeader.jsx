import { Link } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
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
    <header aria-label="Assessment summary" className="bg-[var(--brand-forest)] text-[var(--brand-cream)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`font-semibold ${
                  qualified ? 'text-[#86EFAC]' : 'text-[var(--brand-orange)]'
                }`}
              >
                {qualified ? 'Qualified' : 'Needs review'}
              </span>
              <span className="text-[#F4F1E8]/40">·</span>
              <span className="text-[#F4F1E8]/75">{test?.difficulty}</span>
              {formattedDate && (
                <>
                  <span className="text-[#F4F1E8]/40">·</span>
                  <span className="text-[#F4F1E8]/70">{formattedDate}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl tracking-tight leading-tight">
              {test?.title}
            </h1>

            <p className="text-sm text-[#F4F1E8]/70">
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-xs font-bold transition-colors duration-150"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New assessment</span>
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#F4F1E8]/25 hover:bg-[#F4F1E8]/10 text-[var(--brand-cream)] text-xs font-medium transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
