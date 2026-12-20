export default function ConfigSection({ number, title, helper, id, children }) {
  return (
    <section aria-labelledby={id} className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h2
          id={id}
          className="text-sm font-semibold text-[var(--text-primary)]"
        >
          {number}. {title}
        </h2>
        {helper && (
          <p className="text-xs text-[var(--text-muted)]">{helper}</p>
        )}
      </div>
      {children}
    </section>
  );
}
