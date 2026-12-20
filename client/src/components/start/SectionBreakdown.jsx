export default function SectionBreakdown({ sections = [] }) {
  if (!sections || sections.length === 0) return null;

  return (
    <section aria-label="Section breakdown" className="space-y-1.5">
      <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Sections</h2>

      <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-hidden">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 text-xs font-medium text-[var(--text-secondary)]">
              <th className="py-1.5 px-3">Section</th>
              <th className="py-1.5 px-3 text-right">Questions</th>
              <th className="py-1.5 px-3 text-right">Points</th>
            </tr>
          </thead>
          <tbody>
            {sections.map((sec) => (
              <tr
                key={sec.name}
                className="border-b border-[var(--border-subtle)] last:border-b-0"
              >
                <td className="py-1.5 px-3 font-medium text-[var(--text-primary)]">
                  {sec.name}
                </td>
                <td className="py-1.5 px-3 text-right font-mono-nolig text-[var(--text-secondary)]">
                  {sec.count}
                </td>
                <td className="py-1.5 px-3 text-right font-mono-nolig text-[var(--text-secondary)]">
                  {sec.points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
