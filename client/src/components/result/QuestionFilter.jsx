import { ChevronsUpDown } from 'lucide-react';

export default function QuestionFilter({
  statusFilter,
  onStatusChange,
  typeFilter,
  onTypeChange,
  hasDsa,
  counts,
  allExpanded,
  onToggleExpandAll,
}) {
  const statusOptions = [
    { key: 'all', label: 'All', count: counts.totalCount },
    { key: 'incorrect', label: 'Incorrect', count: counts.incorrectCount },
    { key: 'correct', label: 'Correct', count: counts.correctCount },
    { key: 'unattempted', label: 'Unattempted', count: counts.unattemptedCount },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="tablist"
          aria-label="Filter questions by status"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[var(--radius-surface)] bg-slate-100 border border-[var(--border-subtle)]"
        >
          {statusOptions.map((opt) => {
            const active = statusFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStatusChange(opt.key)}
                className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] ${
                  active
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent'
                }`}
              >
                {opt.label}{' '}
                <span className="font-mono-nolig text-[11px] text-slate-500">
                  ({opt.count})
                </span>
              </button>
            );
          })}
        </div>

        {hasDsa && (
          <div
            role="tablist"
            aria-label="Filter questions by type"
            className="inline-flex items-center gap-1 p-1 rounded-[var(--radius-surface)] bg-slate-100 border border-[var(--border-subtle)]"
          >
            {[
              { key: 'all', label: 'All types' },
              { key: 'mcq', label: 'MCQ' },
              { key: 'dsa', label: 'DSA' },
            ].map((t) => {
              const active = typeFilter === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTypeChange(t.key)}
                  className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] ${
                    active
                      ? 'bg-white text-slate-900 border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onToggleExpandAll}
        className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-[var(--radius-surface)] bg-white hover:bg-slate-50 border border-[var(--border-subtle)] text-xs font-medium text-slate-700 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF]"
      >
        <ChevronsUpDown className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        <span>{allExpanded ? 'Collapse all' : 'Expand all'}</span>
      </button>
    </div>
  );
}
