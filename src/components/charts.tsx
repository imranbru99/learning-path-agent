export function BarList({
  rows,
  label,
}: {
  rows: { label: string; value: number; display: string }[];
  label: string;
}) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  if (rows.length === 0) {
    return <p className="text-sm text-muted">No rows to count yet.</p>;
  }
  return (
    <ul className="grid gap-3" aria-label={label}>
      {rows.map((row) => (
        <li key={row.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span>{row.label}</span>
            <span className="font-semibold text-ink">{row.display}</span>
          </div>
          <div className="h-2 bg-soft" aria-hidden="true">
            <div
              className="h-2 bg-charcoal"
              style={{ width: `${row.value <= 0 ? 0 : Math.max(4, (row.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
