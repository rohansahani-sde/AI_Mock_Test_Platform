import { useRef } from 'react';
import { Check } from 'lucide-react';
import { DIFFICULTIES } from '../../config/assessmentConfig';

export default function DifficultyControl({ value, onChange, disabled, labelledBy }) {
  const itemRefs = useRef([]);
  const selectedItem = DIFFICULTIES.find((d) => d.id === value) || null;
  const descId = 'difficulty-selected-description';

  const handleKeyDown = (idx, e) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (idx + 1) % DIFFICULTIES.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (idx - 1 + DIFFICULTIES.length) % DIFFICULTIES.length;
    } else if (e.key === ' ') {
      e.preventDefault();
      onChange(DIFFICULTIES[idx].id);
      return;
    }

    if (nextIdx !== null) {
      onChange(DIFFICULTIES[nextIdx].id);
      itemRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="space-y-1.5">
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        className="grid grid-cols-3 gap-2.5"
      >
        {DIFFICULTIES.map((item, idx) => {
          const isSelected = value === item.id;
          const isFocusable = isSelected || (!value && idx === 0);

          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-describedby={isSelected ? descId : undefined}
              tabIndex={isFocusable ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className={`px-3 py-2.5 rounded-[var(--radius-control)] border text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-orange)] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                isSelected
                  ? 'border-[var(--brand-forest)] bg-[var(--brand-forest)] text-[var(--brand-cream)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isSelected && (
                <Check className="w-3.5 h-3.5 text-[var(--brand-orange)] shrink-0" aria-hidden="true" />
              )}
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {selectedItem && (
        <p id={descId} className="text-xs text-[var(--text-secondary)]">
          {selectedItem.description}
        </p>
      )}
    </div>
  );
}
