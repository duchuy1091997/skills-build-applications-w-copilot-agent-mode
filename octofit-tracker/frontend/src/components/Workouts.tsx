import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Workouts() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems(null);
    setError(null);
    getJson<{ suggestions: Record<string, unknown>[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => { if (active) setItems(data.suggestions); })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load workout suggestions');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyText="No workout suggestions yet."
      items={items}
      error={error}
      renderItem={(workout) => (
        <span>{String(workout.title)} - {String(workout.reason)}</span>
      )}
    />
  );
}
