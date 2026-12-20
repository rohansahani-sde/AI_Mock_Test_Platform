import { CheckCircle2, XCircle } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';

export default function OptionItem({ optionText, optionIndex, isUserChoice, isCorrectOption }) {
  const letter = String.fromCharCode(65 + optionIndex);

  let rowStyle = 'border-[var(--border-subtle)] bg-white text-slate-700';
  let badgeStyle = 'border-slate-300 bg-slate-50 text-slate-600';

  if (isCorrectOption) {
    rowStyle =
      'border-[var(--semantic-correct-border)] bg-[var(--semantic-correct-bg)] text-slate-900';
    badgeStyle = 'border-emerald-600 bg-emerald-600 text-white';
  } else if (isUserChoice && !isCorrectOption) {
    rowStyle =
      'border-[var(--semantic-incorrect-border)] bg-[var(--semantic-incorrect-bg)] text-slate-900';
    badgeStyle = 'border-rose-600 bg-rose-600 text-white';
  }

  return (
    <div
      className={`px-3.5 py-2.5 rounded-[var(--radius-surface)] border flex items-start justify-between gap-3 ${rowStyle}`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <span
          className={`w-5 h-5 rounded-full border flex items-center justify-center text-[11px] font-mono-nolig font-semibold shrink-0 mt-0.5 ${badgeStyle}`}
        >
          {letter}
        </span>
        <div className="min-w-0 flex-1">
          <MarkdownRenderer content={optionText} className="text-sm" />
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 text-xs font-medium mt-0.5">
        {isUserChoice && !isCorrectOption && (
          <span className="inline-flex items-center gap-1 text-[var(--semantic-incorrect-text)]">
            <XCircle className="w-4 h-4" aria-hidden="true" />
            <span>Your answer</span>
          </span>
        )}
        {isCorrectOption && (
          <span className="inline-flex items-center gap-1 text-[var(--semantic-correct-text)]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isUserChoice ? 'Your answer (Correct)' : 'Correct answer'}</span>
          </span>
        )}
      </div>
    </div>
  );
}
