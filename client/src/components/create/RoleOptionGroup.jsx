import { useRef } from 'react';
import { ROLES } from '../../config/assessmentConfig';
import OptionCard from './OptionCard';

export default function RoleOptionGroup({ value, onChange, disabled, labelledBy }) {
  const itemRefs = useRef([]);

  const handleKeyDown = (idx, e) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (idx + 1) % ROLES.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (idx - 1 + ROLES.length) % ROLES.length;
    } else if (e.key === ' ') {
      e.preventDefault();
      onChange(ROLES[idx].id);
      return;
    }

    if (nextIdx !== null) {
      onChange(ROLES[nextIdx].id);
      itemRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
    >
      {ROLES.map((item, idx) => {
        const isSelected = value === item.id;
        const isFocusable = isSelected || (!value && idx === 0);

        return (
          <OptionCard
            key={item.id}
            id={`role-${item.id.replace(/\s+/g, '-').toLowerCase()}`}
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
            compact
          />
        );
      })}
    </div>
  );
}
