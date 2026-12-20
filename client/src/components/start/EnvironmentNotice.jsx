import { useState, useEffect } from 'react';

export default function EnvironmentNotice({ hasDsa }) {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isNarrow, setIsNarrow] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onResize = () => setIsNarrow(window.innerWidth < 1024);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (!isOffline && !(hasDsa && isNarrow)) return null;

  return (
    <div className="space-y-2" aria-live="polite">
      {isOffline && (
        <p className="text-xs text-[var(--semantic-incorrect-text)] border-l-2 border-[var(--semantic-incorrect-text)] pl-3 py-0.5">
          You appear to be offline. An active connection is required to start and submit.
        </p>
      )}
      {hasDsa && isNarrow && (
        <p className="text-xs text-[var(--text-secondary)] border-l-2 border-[var(--border-strong)] pl-3 py-0.5">
          This assessment includes coding problems; the code editor works best on a larger screen.
        </p>
      )}
    </div>
  );
}
