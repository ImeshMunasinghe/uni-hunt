import type { EventSummary } from '@campus-hunt/shared';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Scan } from './Scan';

const Preview = lazy(() => import('./Preview'));

export function App() {
  // Open /?preview to see the chest without a camera.
  if (new URLSearchParams(location.search).has('preview')) {
    return (
      <Suspense fallback={<main>Loading…</main>}>
        <Preview />
      </Suspense>
    );
  }
  return <Home />;
}

function Home() {
  const [event, setEvent] = useState<EventSummary>();
  const [failed, setFailed] = useState(false);
  // 0 = camera closed. Each new number starts a fresh scan, which is how "Try again" works.
  const [scan, setScan] = useState(0);

  useEffect(() => {
    fetch('/api/events/demo')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(setEvent)
      .catch(() => setFailed(true));
  }, []);

  if (scan) return <Scan key={scan} onClose={() => setScan(0)} onRetry={() => setScan(scan + 1)} />;
  if (failed) return <main role="alert">Could not load the hunt. Reload to try again.</main>;
  if (!event) return <main>Loading…</main>;
  return (
    <main>
      <h1>{event.name}</h1>
      <p>Find a poster, point your camera at the picture and see what comes out.</p>
      <button onClick={() => setScan(1)}>Open camera</button>
    </main>
  );
}
