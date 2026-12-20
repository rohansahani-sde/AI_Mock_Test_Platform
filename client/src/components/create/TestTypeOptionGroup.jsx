import { useRef } from 'react';
import { TEST_TYPES } from '../../config/assessmentConfig';
import OptionCard from './OptionCard';

export default function TestTypeOptionGroup({ value, onChange, disabled, labelledBy }) {
  const itemRefs = useRef([]);

  const handleKeyDown = (idx, e) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (idx + 1) % TEST_TYPES.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (idx - 1 + TEST_TYPES.length) % TEST_TYPES.length;
    } else if (e.key === ' ') {
      e.preventDefault();
      onChange(TEST_TYPES[idx].id);
      return;
    }

    if (nextIdx !== null) {
      onChange(TEST_TYPES[nextIdx].id);
      itemRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
    >
      {TEST_TYPES.map((item, idx) => {
        const isSelected = value === item.id;
        const isFocusable = isSelected || (!value && idx === 0);
        const meta = `${item.totalQuestions} questions · ~${item.durationMinutes} min`;

        return (
          <OptionCard
            key={item.id}
            id={`type-${item.id.toLowerCase()}`}
            buttonRef={(el) => {
              itemRefs.current[idx] = el;
            }}
            selected={isSelected}
            disabled={disabled}
            tabIndex={isFocusable ? 0 : -1}
            onSelect={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            title={item.title}
            description={item.description}
            meta={meta}
          />
        );
      })}
    </div>
  );
}
