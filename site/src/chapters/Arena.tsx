import { metric, num } from '../data';
import { claim } from './costModel';
import { Cite, fmt, Giant, reveal, vars, waves } from './kit';

const crowd = num('ARN-01');
const panels = num('ARN-03');
claim(metric('ARN-04').value === '11 Jul 2026' && metric('ARN-01').reference_period === '10 Oct 2026', 'the record came about three months after the opening');
claim(metric('ARN-02').value === '12 Nov 2026', 'the concert was cancelled about a month after the record');

const SEATS = 100;
/** Arcs of seats around the floor. One light is a hundred people. */
const seats = (() => {
  const n = Math.round(crowd / SEATS);
  const rows = [19, 24, 29, 34, 39, 46];
  const out: [number, number][] = [];
  rows.forEach((count, r) => {
    const [rx, ry] = [130 + r * 44, 74 + r * 34];
    for (let i = 0; i < count && out.length < n; i++) {
      const a = Math.PI * (0.96 + (1.08 * i) / (count - 1));
      out.push([400 + rx * Math.cos(a), 330 + ry * Math.sin(a)]);
    }
  });
  return out;
})();
claim(seats.length === Math.round(crowd / SEATS), 'every hundred people has a light');

/** The hall: every seat drawn, and lit when the crowd is in. */
export const Hall = ({ lit }: { lit: boolean }) => (
      <svg {...reveal(lit ? 0 : 2, lit ? 'pic arena' : 'pic arena dark')} viewBox="45 82 710 300" role="img" aria-hidden={!lit || undefined} aria-label={`${seats.length} small lights in curved rows around a bright court`}>
        <path className="floor" d="M334,326H466L496,368H304Z" /><path className="net" d="M400,324V370" />
        {waves(seats, 24).map((some, k) => <g key={k} className="seats" style={vars({ '--i': k / 24 })}>{some.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="5.500" />)}</g>)}
      </svg>
);

export function Arena() {
  return (
    <div className="lay split lay-giant lay-arena">
      <div className="words">
        <h2 {...reveal(0, 'say')}>On 10 October, <Giant from={0}>{fmt(crowd)}</Giant> people sat in one room and watched volleyball.</h2>
        <p {...reveal(1, 'lede')}>It was a record for SM Seaside Cebu Arena, three months after BINI opened it.</p>
        <p {...reveal(3, 'aside')}>Each light is {SEATS} people.</p>
      </div>
      <Hall lit />
    </div>
  );
}

/** The hall's own curve, seen from under it: a soft tile for every panel. The outer rows are longer, so they hold more. */
const ceiling = [14, 17, 20, 23, 25, 28].flatMap((count, r) => {
  const [rx, ry] = [120 + r * 42, 100 + r * 38];
  const at = (t: number) => { const a = Math.PI * (1 + t); return `${(350 + rx * Math.cos(a)).toFixed(1)},${(315 + ry * Math.sin(a)).toFixed(1)}`; };
  // half the gap between two tiles, wide enough for their round ends
  const gap = 9 / (Math.PI * rx);
  return Array.from({ length: count }, (_, i) => `M${at(i / count + gap)}L${at((i + 0.5) / count)}L${at((i + 1) / count - gap)}`);
});
claim(ceiling.length === panels, 'every ceiling panel has a tile');

export function Ceiling() {
  return (
    <div className="lay split lay-ceiling">
      <div className="words">
        <h2 {...reveal(0, 'say')}>A month later, a metal rod fell from the ceiling.</h2>
        <p {...reveal(1, 'lede')}>LANY&rsquo;s 12 November concert was cancelled. All {panels} ceiling panels were inspected, and cleared by 21 November.</p>
        <p {...reveal(2, 'lede')}>The certificate covers only what could be seen in the areas inspectors could reach. It does not cover structural strength or long-term safety.</p>
      </div>
      <svg {...reveal(3, 'pic panels')} viewBox="0 0 700 330" role="img" aria-label={`${panels} ceiling panels in curved rows`}>
        {ceiling.map((d, i) => <path key={i} style={vars({ '--i': i / panels })} d={d} />)}
      </svg>
    </div>
  );
}

export const ArenaMore = () => (
  <p>The crowd was at the opening night of a Premier Volleyball League conference on 10 October. It was <Cite id="ARN-01">a record for the venue at the time</Cite>; we did not check every event since. BINI gave <Cite id="ARN-04">the first concert</Cite>, on 11 July.</p>
);
export const CeilingMore = () => (
  <>
    <p>The promoter said <Cite id="ARN-02">all tickets would be refunded</Cite>. The contractor said the rod was left behind when the ceiling was installed, and apologized.</p>
    <p>A safety consultant hired for the inspection found no loose parts or debris in the areas examined, and recommended a full inspection at least once a year. <Cite id="ARN-03">SunStar</Cite></p>
    <p>The drawing shows the number of panels, not their real arrangement.</p>
  </>
);
