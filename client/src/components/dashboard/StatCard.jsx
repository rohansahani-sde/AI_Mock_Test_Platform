export default function StatCard({ label, value, subtext, title, sparklinePoints }) {
  const showSparkline = Array.isArray(sparklinePoints) && sparklinePoints.length >= 3;

  let sparkPath = '';
  if (showSparkline) {
    const w = 64;
    const h = 22;
    const step = w / Math.max(1, sparklinePoints.length - 1);
    sparkPath = sparklinePoints
      .map((pt, i) => {
        const x = i * step;
        const y = h - (Math.max(0, Math.min(100, pt.percentage)) / 100) * (h - 4) - 2;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  return (
    <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3.5 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs font-medium text-[var(--text-secondary)]">{label}</div>
        <div
          title={title}
          className="text-lg font-semibold text-[var(--text-primary)] font-mono-nolig mt-1"
        >
          {value}
        </div>
        {subtext && (
          <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{subtext}</div>
        )}
      </div>

      {showSparkline && (
        <svg
          width="64"
          height="22"
          viewBox="0 0 64 22"
          className="shrink-0"
          aria-hidden="true"
        >
          <path
            d={sparkPath}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
