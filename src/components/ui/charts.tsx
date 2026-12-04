/** Dependency-free charts (SVG / CSS). Every series is labelled with text, never colour alone. */

export function DonutChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e8eef6" strokeWidth="18" />
        {total > 0 &&
          data.map((d) => {
            const len = (d.value / total) * c;
            const el = <circle key={d.label} cx="70" cy="70" r={r} fill="none" stroke={d.color} strokeWidth="18" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />;
            offset += len;
            return el;
          })}
      </svg>
      <ul className="space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm" style={{ background: d.color }} aria-hidden />
            <span className="text-navy-700">{d.label}</span>
            <span className="font-bold text-navy-900">{d.value}</span>
            {total > 0 && <span className="text-navy-400">({Math.round((d.value / total) * 100)}%)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarList({ data, color = "#0891b2" }: { data: { name: string; count: number }[]; color?: string }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  if (!data.length) return <p className="py-6 text-center text-sm text-navy-500">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.name}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-navy-700">{d.name}</span>
            <span className="font-bold text-navy-900">{d.count}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-navy-50">
            <div className="h-full rounded-full" style={{ width: `${(d.count / max) * 100}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TrendChart({ data }: { data: { month: string; reports: number; recovered: number }[] }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.reports, d.recovered]));
  const H = 140;
  return (
    <div>
      <div className="flex h-44 items-end gap-3 border-b border-navy-100 px-1" role="img" aria-label={data.map((d) => `${d.month}: ${d.reports} reports, ${d.recovered} recovered`).join("; ")}>
        {data.map((d) => (
          <div key={d.month} className="flex flex-1 flex-col items-center justify-end gap-1">
            <div className="flex items-end gap-1" style={{ height: H }}>
              <div className="w-3 rounded-t bg-navy-700 sm:w-4" style={{ height: `${(d.reports / max) * H}px` }} title={`${d.reports} reports`} />
              <div className="w-3 rounded-t bg-green-500 sm:w-4" style={{ height: `${(d.recovered / max) * H}px` }} title={`${d.recovered} recovered`} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 px-1">
        {data.map((d) => <span key={d.month} className="flex-1 text-center text-xs text-navy-500">{d.month}</span>)}
      </div>
      <div className="mt-4 flex gap-5 text-xs text-navy-600">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-navy-700" />Reports</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-green-500" />Recovered</span>
      </div>
    </div>
  );
}
