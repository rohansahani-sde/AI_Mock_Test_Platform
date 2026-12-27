import React from 'react';
import { AlertCircle, ArrowRight, Check } from 'lucide-react';

const POINTS = ['Timed MCQ and coding tests', 'Python, JavaScript, Java and C++', 'Scores saved to your dashboard'];

export function Field({ label, id, name, ...props }) {
  const fieldId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <label htmlFor={fieldId} className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        id={fieldId}
        name={name || fieldId}
        required
        {...props}
        className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand-forest)] focus:ring-2 focus:ring-[var(--brand-orange)]"
      />
    </label>
  );
}

export default function AuthLayout({ title, error, loading, button, busy, onSubmit, footer, children }) {
  return (
    <div className="grid min-h-[calc(100svh-3.5rem)] bg-[#F4F1E8] text-[#10291F] lg:grid-cols-2">
      <aside className="hidden flex-col justify-center bg-[#10291F] px-12 text-[#F4F1E8] lg:flex xl:px-24">
        <p className="font-display text-6xl leading-none tracking-tight">
          Walk in <span className="text-[#F28C52]">already tested.</span>
        </p>
        <ul className="mt-10 space-y-4">
          {POINTS.map((point) => (
            <li key={point} className="flex items-center gap-3 text-[#F4F1E8]/80">
              <Check className="h-4 w-4 text-[#F28C52]" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-4xl tracking-tight">{title}</h1>

          {error && (
            <p role="alert" className="mt-4 flex items-center gap-2 rounded-xl bg-rose-100 px-4 py-3 text-sm text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {children}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F28C52] py-3 text-sm font-bold transition-colors hover:bg-[#FFA873] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? busy : button}
              {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>

          <p className="mt-6 text-sm text-[#10291F]/70">{footer}</p>
        </div>
      </main>
    </div>
  );
}