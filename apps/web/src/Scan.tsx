import { useEffect, useRef, useState } from 'react';
import { ArError } from './ArError';

type View = 'loading' | 'searching' | 'found' | { error: string };

export function Scan({ onClose, onRetry }: { onClose: () => void; onRetry: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>('loading');

  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;

    async function start() {
      try {
        // Loaded here, not at the top: the AR code is large and most page views never need it.
        const { startAr } = await import('./ar');
        if (signal.aborted) return;
        await startAr(
          container.current!,
          { onFound: () => setView('found'), onLost: () => setView('searching') },
          signal,
        );
        setView((current) => (current === 'loading' ? 'searching' : current));
      } catch (error) {
        if (signal.aborted) return;
        console.error(error);
        const message =
          error instanceof ArError
            ? error.message
            : 'AR could not start on this device. Check your connection and try again.';
        setView({ error: message });
        abort.abort();
      }
    }
    void start();
    return () => abort.abort();
  }, []);

  return (
    <div className="scan">
      <div ref={container} className="camera" />
      <button className="close" onClick={onClose}>
        Close camera
      </button>
      {typeof view === 'object' ? (
        <section className="card" role="alert">
          <h2>Camera problem</h2>
          <p>{view.error}</p>
          <button onClick={onRetry}>Try again</button>
        </section>
      ) : (
        <section className="card" role="status">
          {view === 'loading' && <h2>Starting the camera…</h2>}
          {view === 'searching' && <h2>Point at the picture on the poster</h2>}
          {view === 'found' && <h2>Found it! Now look at the right side of the chest.</h2>}
        </section>
      )}
    </div>
  );
}
