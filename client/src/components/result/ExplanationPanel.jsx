import { ChevronDown, ChevronRight } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';

export default function ExplanationPanel({ explanation, expanded, onToggle, panelId }) {
  if (!explanation) return null;

  return (
    <div className="border-t border-[var(--border-subtle)] pt-3">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] hover:text-[var(--brand-forest-soft)] cursor-pointer rounded px-1 py-0.5"
      >
        {expanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        )}
        <span>{expanded ? 'Hide explanation' : 'Show explanation'}</span>
      </button>

      {expanded && (
        <div
          id={panelId}
          className="mt-2.5 p-3.5 rounded-[var(--radius-surface)] bg-[var(--surface-page)] border border-[var(--border-subtle)]"
        >
          <MarkdownRenderer content={explanation} className="text-xs sm:text-sm text-[var(--text-primary)]" />
        </div>
      )}
    </div>
  );
}
