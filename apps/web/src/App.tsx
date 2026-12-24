import type { EventSummary } from '@campus-hunt/shared';
import { useEffect, useState } from 'react';

export function App() {
  const [event, setEvent] = useState<EventSummary>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/api/events/demo')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(setEvent)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <main role="alert">Could not load the hunt. Reload to try again.</main>;
  if (!event) return <main>Loading…</main>;
  return (
    <main>
      <h1>{event.name}</h1>
      <p>This hunt is {event.status}.</p>
    </main>
  );
}
