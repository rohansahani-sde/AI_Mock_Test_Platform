export default function ScoreTrendChart({ points = [] }) {
  if (points.length < 3) {
    return (
      <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 flex flex-col justify-between min-h-[168px]">
        <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Score trend</h2>
        <p className="text-[13px] text-[var(--text-muted)] my-auto">
          Complete at least 3 evaluated assessments to view your score trend.
        </p>
      </div>
    );
  }

  const width = 460;
  const height = 120;
  const padX = 24;
  const padRight = 10;
  const padY = 14;
  const plotW = width - padX - padRight;
  const plotH = height - padY * 2;
  const stepX = plotW / Math.max(1, points.length - 1);

  const coords = points.map((pt, i) => ({
    x: padX + i * stepX,
    y: padY + plotH - (Math.max(0, Math.min(100, pt.percentage)) / 100) * plotH,
    ...pt,
  }));

  const pathD = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Score trend</h2>
        <span className="text-xs text-[var(--text-muted)] font-mono-nolig">
          Last {points.length} evaluated
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-32"
        role="img"
        aria-label="Score trend over recent evaluated assessments"
      >
        {[0, 50, 100].map((tick) => {
          const y = padY + plotH - (tick / 100) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
              <text
                x={2}
                y={y + 3}
                fontSize="9"
                fill="var(--text-muted)"
                className="font-mono-nolig"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path
          d={pathD}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((c, idx) => (
          <circle
            key={c.id}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 4 : 3}
            fill={idx === coords.length - 1 ? 'var(--brand-orange)' : 'var(--surface-card)'}
            stroke="var(--accent-primary)"
            strokeWidth="2"
          >
            <title>{`${c.label}: ${c.percentage}%`}</title>
          </circle>
        ))}
      </svg>
    </div>
  );
}
