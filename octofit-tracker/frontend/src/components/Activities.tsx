import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Activities() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems(null);
    setError(null);
    getJson<{ activities: Record<string, unknown>[] }>('/api/activities')
      .then((data) => { if (active) setItems(data.activities); })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load activities');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      emptyText="No activities yet."
      items={items}
      error={error}
      renderItem={(activity) => (
        <span>{String(activity.type)} - {String(activity.minutes)} minutes ({String(activity.points)} points)</span>
      )}
    />
  );
}
