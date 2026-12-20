import { Link } from 'react-router-dom';
import { Terminal } from 'lucide-react';

export default function FocusHeader() {
  return (
    <header className="w-full h-14 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="max-w-4xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-[var(--radius-control)]"
        >
          <Terminal className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>MockTest</span>
        </Link>

        <Link
          to="/dashboard"
          className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2.5 py-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          Back to dashboard
        </Link>
      </div>
    </header>
  );
}
