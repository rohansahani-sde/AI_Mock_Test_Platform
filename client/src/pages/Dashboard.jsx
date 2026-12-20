import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDashboardData } from '../hooks/useDashboardData';
import { useAssessmentFilters } from '../hooks/useAssessmentFilters';
import { formatRelativeDate } from '../utils/formatters';
import PageHeader from '../components/dashboard/PageHeader';
import StatCard from '../components/dashboard/StatCard';
import ResumeBanner from '../components/dashboard/ResumeBanner';
import ScoreTrendChart from '../components/dashboard/ScoreTrendChart';
import TopicBars from '../components/dashboard/TopicBars';
import FilterBar from '../components/dashboard/FilterBar';
import AssessmentTable from '../components/dashboard/AssessmentTable';
import EmptyState from '../components/dashboard/EmptyState';
import { DashboardSkeleton } from '../components/dashboard/Skeletons';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    assessments,
    stats,
    resumeAttempt,
    topicBreakdown,
    loading,
    error,
    lastUpdated,
    retry,
    deleteAssessment,
  } = useDashboardData();

  const filters = useAssessmentFilters(assessments);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 text-center space-y-3">
          <h1 className="text-base font-semibold text-[var(--text-primary)]">
            Unable to load dashboard
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="px-3.5 py-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium transition-colors duration-150 cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const lastAttemptInfo = formatRelativeDate(stats.lastAttemptDate);
  const deltaText =
    stats.avgDelta !== null
      ? `${stats.avgDelta >= 0 ? '+' : ''}${stats.avgDelta}% vs previous 3`
      : null;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      <PageHeader displayName={user?.name} lastUpdated={lastUpdated} />

      {assessments.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <ResumeBanner attempt={resumeAttempt} />

          {/* Stats Row */}
          <section
            aria-label="Summary metrics"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <StatCard
              label="Assessments taken"
              value={stats.totalCount}
              subtext={
                stats.evaluatedCount !== stats.totalCount
                  ? `${stats.evaluatedCount} evaluated`
                  : null
              }
            />
            <StatCard
              label="Average score"
              value={stats.avgScore !== null ? `${stats.avgScore}%` : '--'}
              subtext={deltaText}
              sparklinePoints={stats.trendPoints}
            />
            <StatCard
              label="Best score"
              value={stats.bestScore !== null ? `${stats.bestScore}%` : '--'}
            />
            <StatCard
              label="Last attempt"
              value={lastAttemptInfo.relative}
              title={lastAttemptInfo.absolute}
            />
          </section>

          {/* Performance Overview */}
          <section
            aria-label="Performance overview"
            className="grid grid-cols-1 lg:grid-cols-2 gap-3"
          >
            <ScoreTrendChart points={stats.trendPoints} />
            <TopicBars topics={topicBreakdown} />
          </section>

          {/* Assessment History */}
          <section aria-label="Assessment history" className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Assessments
            </h2>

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
        </>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30"
        >
          <div className="w-full max-w-sm rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-4">
            <div className="space-y-1">
              <h3
                id="delete-dialog-title"
                className="text-sm font-semibold text-[var(--text-primary)]"
              >
                Delete assessment
              </h3>
              <p className="text-[13px] text-[var(--text-secondary)]">
                Delete <span className="font-medium text-[var(--text-primary)]">{deleteTarget.displayTitle}</span>? This removes the assessment and its attempt history.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-3 py-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-[13px] font-medium text-[var(--text-secondary)] transition-colors duration-150 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="px-3 py-1.5 rounded-[var(--radius-control)] bg-[var(--semantic-incorrect-text)] hover:opacity-90 text-white text-[13px] font-medium transition-opacity duration-150 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
