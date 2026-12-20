import { Link, useParams } from 'react-router-dom';
import { Target, Clock, Timer, Layers, Code2, AlertCircle, CheckCircle2 } from 'lucide-react';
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6" aria-busy="true" aria-label="Loading assessment result">
      <div className="result-surface p-6 space-y-3 animate-pulse">
        <div className="h-4 w-36 bg-slate-200 rounded" />
        <div className="h-7 w-72 bg-slate-200 rounded" />
        <div className="h-3 w-48 bg-slate-200 rounded" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="result-surface p-4 h-20 animate-pulse bg-slate-100" />
        ))}
      </div>
      <div className="result-surface p-5 h-36 animate-pulse bg-slate-100" />
      <div className="result-surface p-5 h-52 animate-pulse bg-slate-100" />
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
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="result-surface p-6 space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" aria-hidden="true" />
          <h1 className="text-base font-semibold text-slate-900">Unable to load result</h1>
          <p className="text-xs text-slate-600">{error || 'Assessment result not found.'}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={retry}
              className="px-3.5 py-2 rounded-[var(--radius-surface)] bg-[#0052FF] hover:bg-[#0047E0] text-white text-xs font-medium cursor-pointer"
            >
              Retry
            </button>
            <Link
              to="/dashboard"
              className="px-3.5 py-2 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium"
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <ResultHeader test={test} attempt={attempt} />

      {/* Stats Row: only show applicable cards */}
      <section aria-label="Assessment metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          icon={Target}
          label="Accuracy"
          value={`${stats.correctCount} / ${stats.totalCount}`}
          subtext={`${attempt.percentage}% overall`}
        />
        <StatCard
          icon={Clock}
          label="Time taken"
          value={`${stats.timeTakenMinutes} min`}
          subtext={`of ${test.durationMinutes || stats.timeTakenMinutes} min limit`}
        />
        <StatCard
          icon={Timer}
          label="Avg time / question"
          value={`${stats.avgMinutesPerQuestion} min`}
          subtext={`${stats.totalCount} questions`}
        />
        {hasDsa ? (
          <StatCard
            icon={Code2}
            label="DSA solved"
            value={`${stats.dsaCorrect} / ${data.dsaQuestions.length}`}
            subtext={`${stats.topicCount} topics covered`}
          />
        ) : (
          <StatCard
            icon={Layers}
            label="Topics"
            value={`${stats.topicCount}`}
            subtext="Subject areas tested"
          />
        )}
      </section>

      {/* Insights Panel */}
      <TopicBreakdown topics={topicBreakdown} weakestTopic={weakestTopic} />

      {/* Question Review Section */}
      <section aria-label="Question review" className="space-y-4">
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Question Review</h2>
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
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" aria-hidden="true" />
            <p className="text-sm font-medium text-slate-900">
              {statusFilter === 'incorrect'
                ? 'No incorrect answers — nice work.'
                : `No ${statusFilter} questions in this assessment.`}
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="text-xs font-medium text-[#0052FF] hover:underline cursor-pointer"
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
  );
}
