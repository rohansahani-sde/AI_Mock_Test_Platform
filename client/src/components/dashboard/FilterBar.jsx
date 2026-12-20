import { Search } from 'lucide-react';

export default function FilterBar({
  search,
  onSearchChange,
  roleFilter,
  onRoleChange,
  difficultyFilter,
  onDifficultyChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  roles = [],
}) {
  const controlClass =
    'h-8 px-2.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[13px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] transition-colors duration-150';

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
      <div className="relative flex-1 max-w-xs">
        <Search
          className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search assessments..."
          aria-label="Search assessments"
          className={`${controlClass} w-full pl-8`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={roleFilter}
          onChange={(e) => onRoleChange(e.target.value)}
          aria-label="Filter by role"
          className={controlClass}
        >
          <option value="all">All roles</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => onDifficultyChange(e.target.value)}
          aria-label="Filter by difficulty"
          className={controlClass}
        >
          <option value="all">All difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
          className={controlClass}
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="in_progress">In progress</option>
          <option value="not_evaluated">Not evaluated</option>
          <option value="abandoned">Abandoned</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort assessments"
          className={controlClass}
        >
          <option value="date_desc">Newest first</option>
          <option value="date_asc">Oldest first</option>
          <option value="score_desc">Highest score</option>
          <option value="score_asc">Lowest score</option>
        </select>
      </div>
    </div>
  );
}
