import { metric, type Metric } from '../data';

export function levelLabel(m: Metric): string {
  if (m.evidence_level !== 'A') return m.data_class === 'forecast' ? 'Projection, as reported' : m.data_class === 'estimate' ? 'Estimate, as reported' : 'Reported';
  return m.data_class.startsWith('derived') || m.data_class.includes('our average') ? 'Our calculation, official data' : 'Official data';
}

export function MetricList({ ids }: { ids: string[] }) {
  return (
    <ul className="metric-list">
      {ids.map(metric).map((m) => (
        <li key={m.id}>
          <p className="metric-name">{m.name}: <b>{m.value}</b> {m.unit}</p>
          <p>{m.geography} · {m.reference_period} · {levelLabel(m)}</p>
          <p>
            {m.url.startsWith('http') ? <a href={m.url} target="_blank" rel="noreferrer">{m.source}</a> : m.source}
            {' · '}{m.published_or_updated}
          </p>
          <p>How: {m.method}. {m.limitations}</p>
          <p className="metric-id">{m.id}</p>
        </li>
      ))}
    </ul>
  );
}
