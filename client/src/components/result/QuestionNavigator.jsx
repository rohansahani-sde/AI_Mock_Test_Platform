import { Check, X, Minus } from 'lucide-react';

export default function QuestionNavigator({ questions = [], onJumpTo }) {
  if (!questions || questions.length === 0) return null;

  return (
    <nav
      aria-label="Question navigator"
      className="sticky top-2 z-20 result-surface px-3.5 py-2.5 flex items-center gap-2 overflow-x-auto"
    >
      <span className="text-xs font-medium text-slate-500 shrink-0 pr-1">
        Jump to
      </span>
      <div className="flex items-center gap-1.5">
        {questions.map((q) => {
          const num = q.index + 1;
          let chipStyle =
            'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100';
          let StatusIcon = Minus;
          let statusLabel = 'Unattempted';

          if (q.status === 'correct') {
            chipStyle =
              'bg-[var(--semantic-correct-bg)] border-[var(--semantic-correct-border)] text-[var(--semantic-correct-text)] hover:bg-emerald-100/70';
            StatusIcon = Check;
            statusLabel = 'Correct';
          } else if (q.status === 'incorrect') {
            chipStyle =
              'bg-[var(--semantic-incorrect-bg)] border-[var(--semantic-incorrect-border)] text-[var(--semantic-incorrect-text)] hover:bg-rose-100/70';
            StatusIcon = X;
            statusLabel = 'Incorrect';
          }

          return (
            <button
              key={q.id || q.index}
              type="button"
              onClick={() => onJumpTo(q.id || q.index)}
              aria-label={`Question ${num}: ${statusLabel}`}
              title={`Q${num} — ${statusLabel}`}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border text-xs font-mono-nolig font-medium shrink-0 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] ${chipStyle}`}
            >
              <StatusIcon className="w-3 h-3" aria-hidden="true" />
              <span>{num}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
