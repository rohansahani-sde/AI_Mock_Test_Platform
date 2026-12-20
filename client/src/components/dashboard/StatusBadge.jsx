import { CheckCircle2, Clock, AlertCircle, MinusCircle } from 'lucide-react';

const STATUS_CONFIG = {
  completed: {
    label: 'Completed',
    Icon: CheckCircle2,
    classes:
      'bg-[var(--semantic-correct-bg)] border-[var(--semantic-correct-border)] text-[var(--semantic-correct-text)]',
  },
  in_progress: {
    label: 'In progress',
    Icon: Clock,
    classes:
      'bg-[var(--semantic-warn-bg)] border-[var(--semantic-warn-border)] text-[var(--semantic-warn-text)]',
  },
  not_evaluated: {
    label: 'Not evaluated',
    Icon: AlertCircle,
    classes:
      'bg-[var(--surface-muted)] border-[var(--border-subtle)] text-[var(--text-secondary)]',
    tooltip: 'Grading did not complete for this attempt and is excluded from averages.',
  },
  abandoned: {
    label: 'Abandoned',
    Icon: MinusCircle,
    classes:
      'bg-[var(--surface-muted)] border-[var(--border-subtle)] text-[var(--text-muted)]',
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.abandoned;
  const Icon = cfg.Icon;

  return (
    <span
      title={cfg.tooltip}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-control)] border text-xs font-medium whitespace-nowrap ${cfg.classes}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
