import { formatRelativeDate } from '../../utils/formatters';

export default function PageHeader({ displayName, lastUpdated }) {
  const safeName = displayName && !displayName.includes('@') ? displayName.trim() : '';
  const updatedText = lastUpdated ? formatRelativeDate(lastUpdated).relative : null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-1">
      <div>
        <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
          Dashboard
        </h1>
        <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
          {safeName
            ? `Signed in as ${safeName}. Review your recent assessments and scores.`
            : 'Review your recent assessments, scores, and topic accuracy.'}
        </p>
      </div>

      {updatedText && (
        <span className="text-xs text-[var(--text-muted)]">
          Updated {updatedText.toLowerCase()}
        </span>
      )}
    </div>
  );
}
