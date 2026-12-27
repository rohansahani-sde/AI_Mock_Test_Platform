import { Link, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useResultData } from '../hooks/useResultData';
import { useQuestionFilter } from '../hooks/useQuestionFilter';
import ResultHeader from '../components/result/ResultHeader';
import StatCard from '../components/result/StatCard';
import TopicBreakdown from '../components/result/TopicBreakdown';
import QuestionFilter from '../components/result/QuestionFilter';
import QuestionNavigator from '../components/result/QuestionNavigator';
import QuestionCard from '../components/result/QuestionCard';

function ResultSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--surface-page)]" aria-busy="true" aria-label="Loading assessment result">
      <div className="bg-[var(--brand-forest)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-3">
          <div className="h-4 w-36 rounded bg-[#F4F1E8]/15 animate-pulse" />
          <div className="h-9 w-72 rounded bg-[#F4F1E8]/15 animate-pulse" />
          <div className="h-4 w-48 rounded bg-[#F4F1E8]/15 animate-pulse" />
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="result-surface p-4 h-20 animate-pulse" />
          ))}
        </div>
        <div className="result-surface p-5 h-36 animate-pulse" />
        <div className="result-surface p-5 h-52 animate-pulse" />
      </div>
    </div>
  );
}

export default function TestResult() {
  const { id } = useParams();
  const { data, loading, error, retry, reportedIds, submitQuestionReport } = useResultData(id);

  const questions = data?.questions || [];
  const hasDsa = Boolean(data?.hasDsa);

  const {
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    filteredQuestions,
    expandedMap,
    toggleExplanation,
    allExpanded,
    toggleExpandAll,
  } = useQuestionFilter(questions, hasDsa);

  const handleJumpTo = (questionKey) => {
    const targetEl = document.getElementById(`question-card-${questionKey}`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setStatusFilter('all');
    setTypeFilter('all');
    setTimeout(() => {
      const el = document.getElementById(`question-card-${questionKey}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  if (loading) {
    return <ResultSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[var(--surface-page)] flex items-center justify-center p-4">
        <div className="max-w-md w-full result-surface p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[var(--semantic-incorrect-text)] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl text-[var(--text-primary)]">Unable to load result</h1>
          <p className="text-sm text-[var(--text-secondary)]">{error || 'Assessment result not found.'}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={retry}
              className="px-4 py-2 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs font-medium"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { test, attempt, stats, topicBreakdown, weakestTopic } = data;

  return (
    <div className="min-h-screen bg-[var(--surface-page)] text-[var(--text-primary)] pb-12">
      <ResultHeader test={test} attempt={attempt} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Metrics row */}
        <section aria-label="Assessment metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Accuracy"
            value={`${stats.correctCount} / ${stats.totalCount}`}
            subtext={`${attempt.percentage}% overall`}
          />
          <StatCard
            label="Time taken"
            value={`${stats.timeTakenMinutes} min`}
            subtext={`of ${test.durationMinutes || stats.timeTakenMinutes} min limit`}
          />
          <StatCard
            label="Avg time / question"
            value={`${stats.avgMinutesPerQuestion} min`}
            subtext={`${stats.totalCount} questions`}
          />
          {hasDsa ? (
            <StatCard
              label="DSA solved"
              value={`${stats.dsaCorrect} / ${data.dsaQuestions.length}`}
              subtext={`${stats.topicCount} topics covered`}
            />
          ) : (
            <StatCard
              label="Topics"
              value={`${stats.topicCount}`}
              subtext="Subject areas tested"
            />
          )}
        </section>

        {/* Topic Breakdown + What to practice next */}
        <TopicBreakdown topics={topicBreakdown} weakestTopic={weakestTopic} test={test} />

        {/* Question Review Section */}
        <section aria-label="Question review" className="space-y-4">
          <div className="space-y-3">
            <h2 className="font-display text-2xl text-[var(--text-primary)]">Question review</h2>
            <QuestionFilter
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              typeFilter={typeFilter}
              onTypeChange={setTypeFilter}
              hasDsa={hasDsa}
              counts={stats}
              allExpanded={allExpanded}
              onToggleExpandAll={toggleExpandAll}
            />
          </div>

          <QuestionNavigator questions={questions} onJumpTo={handleJumpTo} />

          {filteredQuestions.length === 0 ? (
            <div className="result-surface p-8 text-center space-y-2">
              <CheckCircle2 className="w-6 h-6 text-[var(--semantic-correct-text)] mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {statusFilter === 'incorrect'
                  ? 'No incorrect answers — nice work.'
                  : `No ${statusFilter} questions in this assessment.`}
              </p>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="text-xs font-semibold text-[var(--brand-forest)] underline underline-offset-4 cursor-pointer"
              >
                Show all questions
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const key = q.id || q.index;
                return (
                  <QuestionCard
                    key={key}
                    question={q}
                    expanded={Boolean(expandedMap[key])}
                    onToggleExplanation={() => toggleExplanation(key)}
                    isReported={Boolean(reportedIds[q.id])}
                    onReportIssue={submitQuestionReport}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
