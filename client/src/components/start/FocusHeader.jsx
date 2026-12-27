import { Link } from 'react-router-dom';
import { Terminal, ArrowLeft } from 'lucide-react';

export default function FocusHeader() {
  return (
    <header className="w-full h-14 border-b border-[#F4F1E8]/10 bg-[var(--brand-forest)] text-[var(--brand-cream)]">
      <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-base font-bold rounded"
        >
          <Terminal className="w-4 h-4 text-[var(--brand-orange)]" aria-hidden="true" />
          <span>MockTest</span>
        </Link>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#F4F1E8]/80 hover:text-[#F4F1E8] px-3 py-1.5 rounded-full border border-[#F4F1E8]/20 hover:bg-[#F4F1E8]/10 transition-colors duration-150"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to dashboard</span>
        </Link>
      </div>
    </header>
  );
}
