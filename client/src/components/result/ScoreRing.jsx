export default function ScoreRing({ percentage = 0, score = 0, totalScore = 0, qualified = false }) {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
  const size = 76;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const ringColor = qualified ? '#86EFAC' : '#F28C52';

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Score ${clamped} percent`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(244, 241, 232, 0.16)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-base font-mono-nolig font-bold text-[#F4F1E8]">
          {clamped}%
        </span>
      </div>

      <div className="text-left">
        <div className="text-xs text-[#F4F1E8]/65">Total score</div>
        <div className="text-sm font-mono-nolig font-semibold text-[#F4F1E8]">
          {score} / {totalScore} pts
        </div>
      </div>
    </div>
  );
}
