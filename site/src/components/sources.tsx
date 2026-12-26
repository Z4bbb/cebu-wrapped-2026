import { metric, type Metric } from '../data';

export function levelLabel(m: Metric): string {
  if (m.evidence_level !== 'A') return m.data_class === 'forecast' ? 'Projection, as reported' : m.data_class === 'estimate' ? 'Estimate, as reported' : 'Reported';
  return m.data_class.startsWith('derived') || m.data_class.includes('our average') ? 'Our calculation, official data' : 'Official data';
}

/** A date as people write it. The records hold it as the page gave it, some of them in Philippine Standard Time, which a browser takes for Pacific. */
const written = (raw: string) => {
  const when = /^(\d{4}-\d\d-\d\d|\w{3}, )/.test(raw) ? new Date(raw.replace(/ PST$/, ' GMT+0800')) : undefined;
  return when && !Number.isNaN(when.getTime()) ? when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Manila' }) : '';
};
/** When the source came out, if it says, and when we read it. */
export function dated(m: Metric): string {
  const out = written(m.published_or_updated);
  const read = written(m.collected);
  return [out ? `published ${out}` : /not recorded|see /.test(m.published_or_updated) ? '' : m.published_or_updated.replace(/\d{4}-\d\d-\d\d/, written), read && `read ${read}`].filter(Boolean).join(', ');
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
            {dated(m) && ` · ${dated(m)}`}
          </p>
          <p>How: {m.method}. {m.limitations}</p>
          <p className="metric-id">{m.id}</p>
        </li>
      ))}
    </ul>
  );
}
