import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ScoreCell from './ScoreCell';
import { formatRelativeDate } from '../../utils/formatters';

export default function AssessmentRow({
  item,
  onOpen,
  onRetake,
  onDelete,
  variant = 'table',
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onEsc);
    };
  }, [menuOpen]);

  const dateInfo = formatRelativeDate(item.createdAt);
  const isCompleted = item.normalizedStatus === 'completed' || item.normalizedStatus === 'not_evaluated';
  const primaryActionLabel = isCompleted ? 'Review' : 'Resume';

  const overflowMenu = (
    <div className="relative inline-block" ref={menuRef} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={`Actions for ${item.displayTitle}`}
        className="p-1 rounded-[var(--radius-control)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
      >
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-1 w-36 rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-1 z-30"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onOpen(item);
            }}
            className="w-full px-3 py-1.5 text-left text-[13px] text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors duration-150 cursor-pointer"
          >
            {primaryActionLabel}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onRetake(item);
            }}
            className="w-full px-3 py-1.5 text-left text-[13px] text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors duration-150 cursor-pointer"
          >
            Retake
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onDelete(item);
            }}
            className="w-full px-3 py-1.5 text-left text-[13px] text-[var(--semantic-incorrect-text)] hover:bg-[var(--semantic-incorrect-bg)] transition-colors duration-150 cursor-pointer"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );

  if (variant === 'card') {
    return (
      <div
        onClick={() => onOpen(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(item);
          }
        }}
        role="button"
        tabIndex={0}
        className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 space-y-2.5 hover:bg-[var(--surface-muted)]/50 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--text-primary)]">
              {item.displayTitle}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              {item.modeLabel} · <span title={dateInfo.absolute}>{dateInfo.relative}</span> ·{' '}
              <span className="font-mono-nolig">{item.durationMinutes} min</span>
            </div>
          </div>
          {overflowMenu}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <ScoreCell
            score={item.score}
            totalScore={item.totalScore}
            percentage={item.percentage}
            evaluationStatus={item.evaluationStatus}
            normalizedStatus={item.normalizedStatus}
          />
          <StatusBadge status={item.normalizedStatus} />
        </div>
      </div>
    );
  }

  return (
    <tr
      onClick={() => onOpen(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(item);
        }
      }}
      tabIndex={0}
      className="border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--surface-muted)]/60 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:bg-[var(--surface-muted)]"
    >
      <td className="py-2.5 px-3.5 text-[13px] font-medium text-[var(--text-primary)]">
        {item.displayTitle}
      </td>
      <td className="py-2.5 px-3 text-[13px] text-[var(--text-secondary)] whitespace-nowrap">
        {item.modeLabel}
      </td>
      <td
        className="py-2.5 px-3 text-[13px] text-[var(--text-secondary)] whitespace-nowrap"
        title={dateInfo.absolute}
      >
        {dateInfo.relative}
      </td>
      <td className="py-2.5 px-3 text-[13px] text-[var(--text-secondary)] font-mono-nolig whitespace-nowrap">
        {item.durationMinutes} min
      </td>
      <td className="py-2.5 px-3">
        <ScoreCell
          score={item.score}
          totalScore={item.totalScore}
          percentage={item.percentage}
          evaluationStatus={item.evaluationStatus}
          normalizedStatus={item.normalizedStatus}
        />
      </td>
      <td className="py-2.5 px-3">
        <StatusBadge status={item.normalizedStatus} />
      </td>
      <td className="py-2.5 px-3 text-right">{overflowMenu}</td>
    </tr>
  );
}
