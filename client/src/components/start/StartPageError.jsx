import { Link } from 'react-router-dom';
import FocusHeader from './FocusHeader';

export default function StartPageError({
  title,
  message,
  onRetry,
  resultUrl,
}) {
  return (
    <div className="min-h-screen bg-[var(--surface-page)]">
      <FocusHeader />
      <main className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 text-center space-y-3">
          <h1 className="font-display text-2xl text-[var(--text-primary)]">
            {title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{message}</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-4 py-2 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-[13px] font-bold transition-colors duration-150 cursor-pointer"
              >
                Retry
              </button>
            )}
            {resultUrl && (
              <Link
                to={resultUrl}
                className="px-4 py-2 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-[13px] font-bold transition-colors duration-150"
              >
                View results
              </Link>
            )}
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
