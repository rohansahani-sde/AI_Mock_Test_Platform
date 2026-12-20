import { Link } from 'react-router-dom';
import FocusHeader from './FocusHeader';

export default function StartPageError({
  title,
  message,
  onRetry,
  resultUrl,
}) {
  return (
    <div className="min-h-screen bg-[var(--surface-canvas)]">
      <FocusHeader />
      <main className="max-w-[680px] mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 space-y-3">
          <h1 className="text-base font-semibold text-[var(--text-primary)]">
            {title}
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">{message}</p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-3.5 py-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                Retry
              </button>
            )}
            {resultUrl && (
              <Link
                to={resultUrl}
                className="px-3.5 py-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium transition-colors duration-150"
              >
                View results
              </Link>
            )}
            <Link
              to="/dashboard"
              className="px-3.5 py-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
