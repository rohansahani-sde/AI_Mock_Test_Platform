import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAssessment } from '../hooks/useAssessment';
import { useStartAssessment } from '../hooks/useStartAssessment';
import FocusHeader from '../components/start/FocusHeader';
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

  const metrics = [
    ['Duration', `${assessment.durationMinutes} min`],
    ['Questions', String(assessment.totalQuestions)],
    ['Total points', `${assessment.totalPoints} pts`],
  ];

  return (
    <div className="min-h-screen bg-[var(--surface-page)] text-[var(--text-primary)]">
      <FocusHeader />

      <div className="bg-[var(--brand-forest)] text-[var(--brand-cream)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-3xl sm:text-4xl tracking-tight">
              {assessment.title}
            </h1>
            <p className="text-sm text-[var(--brand-orange)] font-medium">
              {assessment.modeLabel}
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-[#F4F1E8]/15 pt-4">
            {metrics.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-[#F4F1E8]/65">{label}</dt>
                <dd className="font-display text-2xl sm:text-3xl mt-0.5">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-24 sm:pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-7 space-y-5">
            <SectionBreakdown sections={assessment.sections} />
            <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
              <RulesList hasDsa={assessment.hasDsa} />
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-4">
              <h2 className="font-display text-xl text-[var(--text-primary)]">
                Ready to begin?
              </h2>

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
        </div>
      </main>
    </div>
  );
}
