import AssessmentRow from './AssessmentRow';

export default function AssessmentTable({
  items = [],
  page,
  totalPages,
  totalFiltered,
  onPageChange,
  onOpen,
  onRetake,
  onDelete,
  hasActiveFilters,
  onResetFilters,
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center space-y-2">
        <p className="text-[13px] text-[var(--text-secondary)]">
          No assessments match the current filters.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-[13px] font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-visible">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 text-xs font-medium text-[var(--text-secondary)]">
              <th className="py-2 px-3.5">Assessment</th>
              <th className="py-2 px-3">Type</th>
              <th className="py-2 px-3">Date</th>
              <th className="py-2 px-3">Duration</th>
              <th className="py-2 px-3">Score</th>
              <th className="py-2 px-3">Status</th>
              <th className="py-2 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <AssessmentRow
                key={item.id}
                item={item}
                onOpen={onOpen}
                onRetake={onRetake}
                onDelete={onDelete}
                variant="table"
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {items.map((item) => (
          <AssessmentRow
            key={item.id}
            item={item}
            onOpen={onOpen}
            onRetake={onRetake}
            onDelete={onDelete}
            variant="card"
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] pt-1">
          <span className="font-mono-nolig">
            Page {page} of {totalPages} ({totalFiltered} total)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="px-2.5 py-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="px-2.5 py-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
