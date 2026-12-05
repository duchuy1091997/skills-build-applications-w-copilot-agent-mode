import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Leaderboard() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems(null);
    setError(null);
    getJson<{ leaderboard: Record<string, unknown>[] }>('/api/leaderboard')
      .then((data) => { if (active) setItems(data.leaderboard); })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load leaderboard');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyText="No leaderboard rankings or scores yet."
      items={items}
      error={error}
      renderItem={(entry) => (
        <span>#{String(entry.rank)} {String(entry.teamName)} - {String(entry.totalPoints)} points</span>
      )}
    />
  );
}
