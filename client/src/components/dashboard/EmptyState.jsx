import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-6 py-14 text-center space-y-4">
      <h2 className="font-display text-2xl text-[var(--text-primary)]">No assessments yet</h2>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
        Configure your first timed mock test by choosing a role, difficulty, and format.
      </p>
      <Link
        to="/create"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-sm font-bold transition-colors duration-150"
      >
        <span>Start your first assessment</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
