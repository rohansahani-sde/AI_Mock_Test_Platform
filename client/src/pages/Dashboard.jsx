import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDashboardData } from '../hooks/useDashboardData';
import { useAssessmentFilters } from '../hooks/useAssessmentFilters';
import { formatRelativeDate } from '../utils/formatters';
import ResumeBanner from '../components/dashboard/ResumeBanner';
import ScoreTrendChart from '../components/dashboard/ScoreTrendChart';
import TopicBars from '../components/dashboard/TopicBars';
import FilterBar from '../components/dashboard/FilterBar';
import AssessmentTable from '../components/dashboard/AssessmentTable';
import EmptyState from '../components/dashboard/EmptyState';
import { DashboardSkeleton } from '../components/dashboard/Skeletons';

const button = 'cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold disabled:opacity-50';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { assessments, stats, resumeAttempt, topicBreakdown, loading, error, retry, deleteAssessment } =
    useDashboardData();

  const filters = useAssessmentFilters(assessments);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [view, setView] = useState('Overview');

  const handleOpen = (item) => {
    if (item.normalizedStatus === 'completed' || item.normalizedStatus === 'not_evaluated') {
      navigate(`/test/${item.id}/result`);
    } else {
      navigate(`/test/${item.id}`);
    }
  };

  const handleRetake = (item) => {
    const params = new URLSearchParams({
      role: item.role || '',
      difficulty: item.difficulty || '',
      testType: item.testType || '',
    });
    navigate(`/create?${params.toString()}`);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAssessment(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // keep dialog open if delete fails
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="mx-auto max-w-lg space-y-3 px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Unable to load dashboard</h1>
        <p className="text-sm text-[var(--text-secondary)]">{error}</p>
        <button type="button" onClick={retry} className={`${button} bg-[#F28C52] text-[#10291F]`}>
          Retry
        </button>
      </div>
    );
  }

  const lastAttempt = formatRelativeDate(stats.lastAttemptDate);
  const percent = (value) => (value !== null ? `${value}%` : '--');
  const average = stats.avgScore ?? 0;
  const facts = [
    ['Best score', percent(stats.bestScore)],
    ['Tests taken', stats.totalCount],
    ['Last attempt', lastAttempt.relative],
  ];

  return (
    <main className="min-h-[calc(100svh-3.5rem)] bg-[var(--surface-page)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl tracking-tight">
            Hi {user?.name ? user.name.split(' ')[0] : 'there'}, here’s how you’re doing
          </h1>
          {assessments.length > 0 && (
            <div role="group" aria-label="Dashboard view" className="flex rounded-full bg-[var(--surface-muted)] p-1">
              {['Overview', 'History'].map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={view === name}
                  onClick={() => setView(name)}
                  className={`${button} ${view === name ? 'bg-[#10291F] text-[#F4F1E8]' : ''}`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>

        {assessments.length === 0 ? (
          <EmptyState />
        ) : view === 'Overview' ? (
          <>
            <ResumeBanner attempt={resumeAttempt} />
            <div className="grid items-start gap-4 lg:grid-cols-[280px_1.3fr_1fr]">
              <section aria-label="Your scores" className="self-stretch rounded-2xl bg-[#10291F] p-6 text-[#F4F1E8]">
                <div className="relative mx-auto w-40">
                  <svg viewBox="0 0 120 120" className="-rotate-90" aria-hidden="true">
                    <circle cx="60" cy="60" r="52" fill="none" strokeWidth="9" stroke="#F4F1E8" strokeOpacity="0.15" />
                    <circle cx="60" cy="60" r="52" fill="none" strokeWidth="9" stroke="#F28C52" pathLength="100" strokeDasharray={`${average} 100`} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-4xl">{percent(stats.avgScore)}</span>
                    <span className="text-xs text-[#F4F1E8]/60">average</span>
                  </div>
                </div>
                <dl className="mt-6 space-y-3 text-sm">
                  {facts.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 border-t border-[#F4F1E8]/15 pt-3">
                      <dt className="text-[#F4F1E8]/60">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <ScoreTrendChart points={stats.trendPoints} />
              <div className="max-h-[400px] overflow-y-auto">
                <TopicBars topics={topicBreakdown} />
              </div>
            </div>
          </>
        ) : (
          <section aria-label="Assessment history" className="space-y-3">
            <FilterBar
              search={filters.search}
              onSearchChange={filters.setSearch}
              roleFilter={filters.roleFilter}
              onRoleChange={filters.setRoleFilter}
              difficultyFilter={filters.difficultyFilter}
              onDifficultyChange={filters.setDifficultyFilter}
              statusFilter={filters.statusFilter}
              onStatusChange={filters.setStatusFilter}
              sortBy={filters.sortBy}
              onSortChange={filters.setSortBy}
              roles={filters.roles}
            />
            <AssessmentTable
              items={filters.paginated}
              page={filters.page}
              totalPages={filters.totalPages}
              totalFiltered={filters.filtered.length}
              onPageChange={filters.setPage}
              onOpen={handleOpen}
              onRetake={handleRetake}
              onDelete={setDeleteTarget}
              hasActiveFilters={filters.hasActiveFilters}
              onResetFilters={filters.resetFilters}
            />
          </section>
        )}
      </div>

      {deleteTarget && (
        <div role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--surface-card)] p-6">
            <h3 id="delete-dialog-title" className="font-display text-2xl">Delete assessment</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Delete <b>{deleteTarget.displayTitle}</b>? This removes the assessment and its attempt history.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className={`${button} border border-[var(--border-subtle)]`}>
                Cancel
              </button>
              <button type="button" onClick={confirmDelete} disabled={deleting} className={`${button} bg-[var(--semantic-incorrect-text)] text-white`}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}