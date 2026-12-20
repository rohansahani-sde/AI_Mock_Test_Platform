import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAssessment } from '../hooks/useAssessment';
import { useStartAssessment } from '../hooks/useStartAssessment';
import FocusHeader from '../components/start/FocusHeader';
import TestOverview from '../components/start/TestOverview';
import SectionBreakdown from '../components/start/SectionBreakdown';
import RulesList from '../components/start/RulesList';
import StartNotice from '../components/start/StartNotice';
import EnvironmentNotice from '../components/start/EnvironmentNotice';
import StartActions from '../components/start/StartActions';
import StartPageSkeleton from '../components/start/StartPageSkeleton';
import StartPageError from '../components/start/StartPageError';

export default function TestStartPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { assessment, loading, error, errorStatus, retry } = useAssessment(id);
  const { starting, startError, startOrResume } = useStartAssessment(id);

  useEffect(() => {
    if (assessment?.status === 'completed') {
      navigate(`/test/${id}/result`, { replace: true });
    }
  }, [assessment?.status, id, navigate]);

  if (loading || assessment?.status === 'completed') {
    return <StartPageSkeleton />;
  }

  if (error || !assessment) {
    const title =
      errorStatus === 403
        ? 'Access denied'
        : errorStatus === 404
        ? 'Assessment not found'
        : 'Unable to load assessment';
    return (
      <StartPageError
        title={title}
        message={error || 'This assessment could not be loaded.'}
        onRetry={errorStatus !== 403 && errorStatus !== 404 ? retry : undefined}
      />
    );
  }

  if (assessment.status === 'expired') {
    return (
      <StartPageError
        title="Assessment expired"
        message="The time limit for this assessment has ended and it was not submitted."
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)]">
      <FocusHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-24 sm:pb-6 space-y-4">
        <header className="pb-3 border-b border-[var(--border-subtle)] flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-lg font-semibold text-[var(--text-primary)] tracking-tight">
            {assessment.title}
          </h1>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {assessment.modeLabel}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start pb-3 border-b border-[var(--border-subtle)]">
          <TestOverview
            durationMinutes={assessment.durationMinutes}
            totalQuestions={assessment.totalQuestions}
            totalPoints={assessment.totalPoints}
          />

          <SectionBreakdown sections={assessment.sections} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <RulesList hasDsa={assessment.hasDsa} />

          <div className="space-y-4 md:pt-2">
            <StartNotice
              status={assessment.status}
              minutesRemaining={assessment.minutesRemaining}
              answeredCount={assessment.answeredCount}
              totalQuestions={assessment.totalQuestions}
            />

            <EnvironmentNotice hasDsa={assessment.hasDsa} />

            <StartActions
              status={assessment.status}
              durationMinutes={assessment.durationMinutes}
              starting={starting}
              startError={startError}
              onStart={() => startOrResume(assessment.status)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
