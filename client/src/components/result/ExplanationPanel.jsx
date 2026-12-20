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
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] rounded px-1 py-0.5"
      >
        {expanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        )}
        <span>{expanded ? 'Hide explanation' : 'Show explanation'}</span>
      </button>

      {expanded && (
        <div
          id={panelId}
          className="mt-2.5 p-3.5 rounded-[var(--radius-surface)] bg-[var(--surface-muted)] border border-[var(--border-subtle)]"
        >
          <MarkdownRenderer content={explanation} className="text-xs sm:text-sm text-slate-700" />
        </div>
      )}
    </div>
  );
}
