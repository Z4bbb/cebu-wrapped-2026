import { BOUNDARY_CREDIT } from '../components/cityShape';
import { MetricList } from '../components/sources';
import { cost, dengueTop, places, prices } from '../data';
import { BINALIW_CHAPTER } from '../story/chapters';
import { CHAPTERS, SCENES } from '../story/scenes';
import { lastScene } from '../story/Story';
import { GROUPS } from './Other';

const LAST = CHAPTERS.length - 1;

export function Sources() {
  const other = GROUPS.flatMap((g) => g.entries.map((e) => e.id)).flatMap((id) => (id === 'DEN-01' ? [id, 'DEN-02', 'DEN-05', 'DEN-06', 'DEN-07'] : id === 'DEN-08' ? [id, 'DEN-09'] : id === 'DIS-01' ? [id, 'DIS-02'] : id === 'DIS-03' ? [id, 'DIS-04'] : id === 'RAI-01' ? [id, 'RAI-02'] : id === 'BRT-01' ? [id, 'BRT-02', 'BRT-03', 'BRT-04', 'BRT-05', 'TRN-03'] : [id]));
  return (
    <main className="page">
      <p><a href={`#/${lastScene.id}`}>← Back to the story</a> · <a href="#/report">The story as one page</a></p>
      <h1>Sources and methods</h1>
      <p>Every number in Cebu Wrapped 2026 is listed here with its source, period, method and limits. <b>Official data</b> comes from a government publication. <b>Our calculation</b> is worked out from it. <b>Reported</b> means a news report naming an official, organizer or school.</p>
      <p>The chapters share a year, not a cause. Where two things happened close together, we say so and claim nothing more.</p>
      <p>Shop prices: Philippine Statistics Authority, average retail prices in the City of Cebu, table dated {prices.table_date}. Price index: table updated {cost.table_date}. Both run to {prices.last_month}, so neither covers a full year.</p>
      <p>{BOUNDARY_CREDIT} {places.credit}. Streets on the cover: OpenStreetMap contributors (ODbL), 22 December 2026.</p>
      {CHAPTERS.map((c, n) => {
        const ids = [...new Set(SCENES.filter((s) => s.chapter === n).flatMap((s) => s.sources))];
        return ids.length > 0 && (
          <section key={c.title}>
            <h2>{n < LAST && `${n}. `}{c.title}</h2>
            {n === BINALIW_CHAPTER && <p>No names, ages or photographs of the dead are published here, and the chapter has no sound, question or share image.</p>}
            {(n === 1 || n === 2) && <p>Crowd figures are estimates of attendance, not counts of people or residents.</p>}
            <MetricList ids={ids} />
          </section>
        );
      })}
      <section>
        <h2>What else happened</h2>
        <p>Behind the entries on <a href="#/other">their own page</a>.</p>
        <MetricList ids={other} />
      </section>
      <h2>Sound</h2>
      <p>Every sound is made in your browser when it plays. There are no recordings, and sound is off until you turn it on.</p>
      <h2>Barangay profiles</h2>
      <p>
        Not part of this year&rsquo;s story, because the figures are mostly from earlier years. Population, households and age:
        Philippine Statistics Authority censuses. Hazard models: Project NOAH (ODbL 1.0); the barangay table derived from them
        carries the same licence. Dengue counts by barangay: <a href={dengueTop.url}>{dengueTop.source}</a>.
      </p>
    </main>
  );
}
