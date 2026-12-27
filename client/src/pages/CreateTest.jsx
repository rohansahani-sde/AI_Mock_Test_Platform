import { useEffect } from 'react';
import { useAssessmentConfig } from '../hooks/useAssessmentConfig';
import { useGenerateAssessment } from '../hooks/useGenerateAssessment';
import ConfigSection from '../components/create/ConfigSection';
import RoleOptionGroup from '../components/create/RoleOptionGroup';
import DifficultyControl from '../components/create/DifficultyControl';
import TestTypeOptionGroup from '../components/create/TestTypeOptionGroup';
import AssessmentSummary from '../components/create/AssessmentSummary';
import MobileActionBar from '../components/create/MobileActionBar';

export default function CreateTest() {
  const {
    role,
    difficulty,
    testType,
    setRole,
    setDifficulty,
    setTestType,
    selectedRole,
    selectedDifficulty,
    selectedTestType,
    missingHint,
    isValid,
  } = useAssessmentConfig();

  const {
    generating,
    error,
    elapsedSeconds,
    generate,
    cancel,
  } = useGenerateAssessment();

  const handleSubmit = () => {
    if (!isValid || generating) return;
    generate({ role, difficulty, testType });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Enter') return;
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'a' || tag === 'textarea') return;
      if (isValid && !generating) {
        e.preventDefault();
        generate({ role, difficulty, testType });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isValid, generating, generate, role, difficulty, testType]);

  return (
    <main className="min-h-[calc(100svh-3.5rem)] bg-[var(--surface-page)] text-[var(--text-primary)] pb-24 lg:pb-8">
      <header className="bg-[var(--brand-forest)] text-[var(--brand-cream)]">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-2xl sm:text-3xl tracking-tight">
            New assessment
          </h1>
          <p className="text-xs sm:text-sm text-[#F4F1E8]/75">
            Choose a role, difficulty level, and test type to generate a timed assessment.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-3.5">
            <ConfigSection
              id="section-role"
              number={1}
              title="Role"
              helper="Select the engineering track for your questions."
            >
              <RoleOptionGroup
                value={role}
                onChange={setRole}
                disabled={generating}
                labelledBy="section-role"
              />
            </ConfigSection>

            <ConfigSection
              id="section-difficulty"
              number={2}
              title="Difficulty"
              helper="Set the problem complexity and constraint level."
            >
              <DifficultyControl
                value={difficulty}
                onChange={setDifficulty}
                disabled={generating}
                labelledBy="section-difficulty"
              />
            </ConfigSection>

            <ConfigSection
              id="section-test-type"
              number={3}
              title="Test type"
              helper="Include conceptual questions, coding problems, or both."
            >
              <TestTypeOptionGroup
                value={testType}
                onChange={setTestType}
                disabled={generating}
                labelledBy="section-test-type"
              />
            </ConfigSection>
          </div>

          <div className="lg:col-span-4">
            <AssessmentSummary
              selectedRole={selectedRole}
              selectedDifficulty={selectedDifficulty}
              selectedTestType={selectedTestType}
              missingHint={missingHint}
              isValid={isValid}
              generating={generating}
              elapsedSeconds={elapsedSeconds}
              error={error}
              onGenerate={handleSubmit}
              onCancel={cancel}
            />
          </div>
        </div>
      </div>

      <MobileActionBar
        selectedRole={selectedRole}
        selectedDifficulty={selectedDifficulty}
        selectedTestType={selectedTestType}
        missingHint={missingHint}
        isValid={isValid}
        generating={generating}
        elapsedSeconds={elapsedSeconds}
        error={error}
        onGenerate={handleSubmit}
        onCancel={cancel}
      />
    </main>
  );
}
