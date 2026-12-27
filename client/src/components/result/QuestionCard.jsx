import { useState } from 'react';
import { CheckCircle2, XCircle, MinusCircle, Flag } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import OptionItem from './OptionItem';
import ExplanationPanel from './ExplanationPanel';

export default function QuestionCard({
  question,
  expanded,
  onToggleExplanation,
  isReported,
  onReportIssue,
}) {
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportNote, setReportNote] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportError, setReportError] = useState('');

  const qNum = question.index + 1;
  const userAns = question.userAnswer || {};
  const isMcq = question.type === 'MCQ';

  let StatusIcon = MinusCircle;
  let statusText = 'Unattempted';
  let statusStyle = 'text-slate-600 bg-slate-100 border-slate-200';

  if (question.status === 'correct') {
    StatusIcon = CheckCircle2;
    statusText = 'Correct';
    statusStyle =
      'text-[var(--semantic-correct-text)] bg-[var(--semantic-correct-bg)] border-[var(--semantic-correct-border)]';
  } else if (question.status === 'incorrect') {
    StatusIcon = XCircle;
    statusText = 'Incorrect';
    statusStyle =
      'text-[var(--semantic-incorrect-text)] bg-[var(--semantic-incorrect-bg)] border-[var(--semantic-incorrect-border)]';
  }

  const userLetter =
    isMcq && userAns.selectedOption !== null && userAns.selectedOption !== undefined
      ? String.fromCharCode(65 + userAns.selectedOption)
      : null;
  const correctLetter =
    isMcq && question.correctAnswer !== null && question.correctAnswer !== undefined
      ? String.fromCharCode(65 + question.correctAnswer)
      : null;

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportNote.trim()) return;
    setSubmittingReport(true);
    setReportError('');
    try {
      await onReportIssue(question.id, reportNote.trim());
      setShowReportForm(false);
      setReportNote('');
    } catch (err) {
      setReportError(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <article
      id={`question-card-${question.id || question.index}`}
      aria-label={`Question ${qNum}`}
      className="result-surface p-5 space-y-4 scroll-mt-16"
    >
      {/* Compact Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono-nolig font-semibold text-slate-900">
              Q{qNum}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${statusStyle}`}
            >
              <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{statusText}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {question.difficulty} · {isMcq ? 'Multiple Choice' : 'Algorithm Challenge'}
            {question.topics?.length > 0 ? ` · ${question.topics.join(', ')}` : ''}
          </p>
        </div>

        <span className="text-xs font-mono-nolig font-medium text-slate-600 shrink-0">
          {question.earnedPoints} / {question.maxPoints} pts
        </span>
      </div>

      {/* Question Body (Markdown + Syntax Highlighted Code) */}
      <MarkdownRenderer
        content={question.title || question.description}
        className="text-slate-900 font-normal"
      />

      {isMcq ? (
        <div className="space-y-2">
          <div className="space-y-2">
            {question.options?.map((optText, optIdx) => (
              <OptionItem
                key={optIdx}
                optionText={optText}
                optionIndex={optIdx}
                isUserChoice={userAns.selectedOption === optIdx}
                isCorrectOption={question.correctAnswer === optIdx}
              />
            ))}
          </div>

          {question.status === 'incorrect' && userLetter && correctLetter && (
            <p className="text-xs text-slate-600 pt-1">
              Your answer: <span className="font-mono-nolig font-semibold text-[var(--semantic-incorrect-text)]">{userLetter}</span>
              {' — '}
              Correct answer: <span className="font-mono-nolig font-semibold text-[var(--semantic-correct-text)]">{correctLetter}</span>
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {userAns.executionResult && (
            <div className="flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-[var(--radius-surface)] bg-[var(--surface-muted)] border border-[var(--border-subtle)] text-xs text-slate-700">
              <span>
                Test cases passed:{' '}
                <strong className="font-mono-nolig text-slate-900">
                  {userAns.executionResult.passed || 0} / {userAns.executionResult.total || 0}
                </strong>
              </span>
              {userAns.executionResult.error && (
                <span className="text-[var(--semantic-incorrect-text)] font-mono-nolig">
                  {userAns.executionResult.error}
                </span>
              )}
            </div>
          )}

          {userAns.code && (
            <MarkdownRenderer
              content={`\`\`\`${userAns.language || 'text'}\n${userAns.code}\n\`\`\``}
            />
          )}
        </div>
      )}

      {/* Collapsible Explanation */}
      <ExplanationPanel
        explanation={question.explanation}
        expanded={expanded}
        onToggle={onToggleExplanation}
        panelId={`explanation-${question.id || question.index}`}
      />

      {/* Footer: Report an issue */}
      <div className="pt-1 flex flex-col gap-2">
        <div className="flex items-center justify-end">
          {isReported ? (
            <span className="text-xs text-slate-500">Issue reported — thank you.</span>
          ) : (
            <button
              type="button"
              onClick={() => setShowReportForm((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer rounded px-1.5 py-0.5"
            >
              <Flag className="w-3 h-3" aria-hidden="true" />
              <span>Report an issue with this question</span>
            </button>
          )}
        </div>

        {showReportForm && !isReported && (
          <form
            onSubmit={handleReportSubmit}
            className="p-3 rounded-[var(--radius-surface)] bg-[var(--surface-muted)] border border-[var(--border-subtle)] space-y-2"
          >
            <label
              htmlFor={`report-note-${question.id || question.index}`}
              className="block text-xs font-medium text-slate-700"
            >
              Describe the issue (e.g., incorrect answer key, ambiguous wording)
            </label>
            <textarea
              id={`report-note-${question.id || question.index}`}
              rows={2}
              value={reportNote}
              onChange={(e) => setReportNote(e.target.value)}
              placeholder="Write a brief note..."
              className="w-full px-3 py-2 text-xs bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-[var(--radius-control)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-forest)]"
              required
            />
            {reportError && (
              <p className="text-xs text-[var(--semantic-incorrect-text)]">{reportError}</p>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReportForm(false)}
                className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReport || !reportNote.trim()}
                className="px-3.5 py-1.5 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {submittingReport ? 'Submitting...' : 'Submit report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}
