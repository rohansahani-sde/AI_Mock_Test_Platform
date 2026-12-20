import { Link } from 'react-router-dom';

export default function EmptyState() {
  return (
    <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center space-y-3">
      <p className="text-[13px] text-[var(--text-secondary)]">
        You have not taken any assessments yet.
      </p>
      <Link
        to="/create"
        className="inline-flex items-center px-3.5 py-2 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2"
      >
        New Assessment
      </Link>
    </div>
  );
}
