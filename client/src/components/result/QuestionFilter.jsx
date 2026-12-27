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
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--surface-muted)] border border-[var(--border-subtle)]"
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
                className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--brand-forest)] text-[var(--brand-cream)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}{' '}
                <span className={`font-mono-nolig text-[11px] ${active ? 'text-[#F4F1E8]/75' : 'text-[var(--text-muted)]'}`}>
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
            className="inline-flex items-center gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--surface-muted)] border border-[var(--border-subtle)]"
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
                  className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-forest)] text-[var(--brand-cream)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
        className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-full bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
      >
        <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        <span>{allExpanded ? 'Collapse all' : 'Expand all'}</span>
      </button>
    </div>
  );
}
