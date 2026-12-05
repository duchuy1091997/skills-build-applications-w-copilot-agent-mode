type Props = {
  title: string;
  description: string;
  emptyText: string;
  items: Record<string, unknown>[] | null;
  error: string | null;
  renderItem: (item: Record<string, unknown>) => React.ReactNode;
};

export function CapabilityCard({ title, description, emptyText, items, error, renderItem }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {error && <p role="alert">Unable to load {title}: {error}</p>}
        {!error && items === null && <p role="status">Loading {title.toLowerCase()}...</p>}
        {!error && items?.length === 0 && <p>{emptyText}</p>}
        {!error && items && items.length > 0 && (
          <ul className="list-unstyled mb-0">
            {items.map((item, index) => (
              <li key={index}>{renderItem(item)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
