import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Teams() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems(null);
    setError(null);
    getJson<{ teams: Record<string, unknown>[] }>('/api/teams')
      .then((data) => { if (active) setItems(data.teams); })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load teams');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      emptyText="No teams yet."
      items={items}
      error={error}
      renderItem={(team) => (
        <span>{String(team.name)} - {Array.isArray(team.members) ? team.members.join(', ') : 'No members'}</span>
      )}
    />
  );
}
