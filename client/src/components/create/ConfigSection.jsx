export default function ConfigSection({ number, title, helper, id, children }) {
  return (
    <section aria-labelledby={id} className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h2
          id={id}
          className="font-display text-lg text-[var(--text-primary)] tracking-tight"
        >
          <span className="font-mono text-xs font-semibold text-[var(--text-muted)] mr-1.5">
            0{number}
          </span>
          {title}
        </h2>
        {helper && (
          <p className="text-xs text-[var(--text-secondary)]">{helper}</p>
        )}
      </div>
      {children}
    </section>
  );
}
