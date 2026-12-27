import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { user } = useAuth();
  const homePath = user ? '/dashboard' : '/';

  return (
    <main className="min-h-[calc(100svh-3.5rem)] bg-[var(--surface-page)] text-[var(--text-primary)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center space-y-4">
        <p className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-orange)] uppercase">
          404 · Not found
        </p>
        <h1 className="font-display text-4xl tracking-tight text-[var(--text-primary)]">
          Page not found
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={homePath}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] px-5 py-2.5 text-sm font-bold text-[var(--brand-forest)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{user ? 'Go to dashboard' : 'Back to home'}</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
