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
        <path className="floor" d="M334,326H466L496,368H304Z" /><path className="net" d="M400,318V370" />{lit && <g className="spike"><circle className="ball" cx="400" cy="312" r="7" /></g>}
        {waves(seats, 24).map((some, k) => <g key={k} className="seats" style={vars({ '--i': k / 24 })}>{some.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="5.500" />)}</g>)}
      </svg>
);

export function Arena() {
  return (
    <div className="lay split lay-giant lay-arena">
      <div className="words">
        <h2 {...reveal(0, 'say')}>On 10 October, <Giant from={0}>{fmt(crowd)}</Giant> people came to watch volleyball.</h2>
        <p {...reveal(1, 'lede')}>It was reported as a record for SM Seaside Cebu Arena, three months after BINI opened it.</p>
        <p {...reveal(3, 'aside')}>Each light is {SEATS} people.</p>
      </div>
      <Hall lit />
    </div>
  );
}

/** The ceiling from the floor below it: the row overhead is the largest, and the rows run away from it. */
const ceiling = [25, 25, 25, 26, 26].flatMap((count, r) => {
  const top = [0, 42, 77, 106, 129]; const deep = [37, 31, 25, 20, 16];
  const at = (t: number, down: number) => { const x = 2 * t - 1; return `${(350 + x * (346 - down * 1.05)).toFixed(1)},${(4 + down + 26 * x * x * (1 - down / 260)).toFixed(1)}`; };
  return Array.from({ length: count }, (_, i) => { const [a, b, up, low] = [(i + 0.07) / count, (i + 0.93) / count, top[r], top[r] + deep[r]]; return `M${at(a, up)}L${at(b, up)}L${at(b, low)}L${at(a, low)}Z`; });
});
claim(ceiling.length === panels, 'every ceiling panel has a tile');

/** Where the rod hung is not known, so it falls to the middle of the empty floor. */
const Rod = () => (
  <>
    <path className="floor" d="M218,300H482L560,372H140Z" />
    <path className="fell" d="M350,158V318" />
    <g transform="translate(350 336)"><rect className="rod" x="-86" y="-5.500" width="172" height="11" rx="5.500" /></g>
  </>
);

export function Ceiling() {
  return (
    <div className="lay split lay-ceiling">
      <div className="words">
        <h2 {...reveal(0, 'say')}>A month later, a metal rod fell from the ceiling.</h2>
        <p {...reveal(1, 'lede')}>LANY&rsquo;s 12 November concert was cancelled. All {panels} ceiling panels were inspected, and cleared by 21 November.</p>
        <p {...reveal(2, 'lede')}>The certificate is for what inspectors could see and reach. It does not cover structural strength or long-term safety.</p>
      </div>
      <svg {...reveal(0, 'pic panels')} viewBox="0 0 700 376" role="img" aria-label={`${panels} ceiling panels in rows over an empty floor, and a metal rod lying on it`}>
        {ceiling.map((d, i) => <path key={i} style={vars({ '--i': i / panels })} d={d} />)}
        <Rod />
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
