import { Check } from 'lucide-react';

export default function OptionCard({
  id,
  selected,
  disabled,
  tabIndex,
  onSelect,
  onKeyDown,
  buttonRef,
  title,
  description,
  meta,
  compact = false,
}) {
  const descId = description ? `${id}-desc` : undefined;

  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={selected}
      aria-describedby={descId}
      tabIndex={tabIndex}
      disabled={disabled}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={`w-full text-left rounded-[var(--radius-surface)] border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-1 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
        compact ? 'px-3.5 py-2.5' : 'px-4 py-3'
      } ${
        selected
          ? 'border-[var(--accent-primary)] bg-[var(--color-electric-50)]/60'
          : 'border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)]/60'
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 space-y-0.5">
          <div className="text-[13px] font-medium text-[var(--text-primary)]">
            {title}
          </div>
          {description && (
            <p
              id={descId}
              className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-1"
            >
              {description}
            </p>
          )}
          {meta && (
            <div className="text-xs font-mono-nolig text-[var(--text-muted)] pt-0.5">
              {meta}
            </div>
          )}
        </div>

        <span
          aria-hidden="true"
          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-150 ${
            selected
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
              : 'border-[var(--border-strong)] bg-[var(--surface-card)]'
          }`}
        >
          {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
        </span>
      </div>
    </button>
  );
}
