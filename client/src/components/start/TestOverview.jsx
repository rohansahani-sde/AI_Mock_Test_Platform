export default function TestOverview({ durationMinutes, totalQuestions, totalPoints }) {
  const rows = [
    { label: 'Duration', value: `${durationMinutes} minutes` },
    { label: 'Total questions', value: String(totalQuestions) },
    { label: 'Total points', value: `${totalPoints} pts` },
  ];

  return (
    <section aria-label="Assessment overview" className="space-y-1.5">
      <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Overview</h2>
      <dl className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="py-2 flex items-center justify-between gap-4 text-[13px]"
          >
            <dt className="text-[var(--text-secondary)]">{row.label}</dt>
            <dd className="font-mono-nolig font-medium text-[var(--text-primary)]">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
