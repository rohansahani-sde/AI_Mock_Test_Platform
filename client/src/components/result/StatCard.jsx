export default function StatCard({ label, value, subtext }) {
  return (
    <div className="result-surface p-4 space-y-1">
      <div className="text-xs font-medium text-[var(--text-muted)]">{label}</div>
      <div className="font-display text-2xl text-[var(--text-primary)] leading-tight">
        {value}
      </div>
      {subtext && (
        <div className="text-xs text-[var(--text-secondary)] truncate">{subtext}</div>
      )}
    </div>
  );
}
