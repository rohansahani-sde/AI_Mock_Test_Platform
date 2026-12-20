export default function StatCard({ label, value, subtext, icon: Icon }) {
  return (
    <div className="result-surface p-4 flex items-start gap-3">
      {Icon && (
        <div className="w-8 h-8 rounded-[var(--radius-surface)] bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
      )}
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="text-base font-semibold text-slate-900 mt-0.5 font-mono-nolig">
          {value}
        </div>
        {subtext && (
          <div className="text-xs text-slate-500 mt-0.5 truncate">{subtext}</div>
        )}
      </div>
    </div>
  );
}
