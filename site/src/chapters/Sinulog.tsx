import { metric, num } from '../data';
import { claim } from './costModel';
import { Cite, reveal, vars } from './kit';

claim(metric('SIN-05').value === 'before 8 p.m.' && metric('SIN-06').value === 'around 11 p.m.', 'the festival ended about three hours earlier');
claim(metric('SIN-07').value === '9 a.m.', 'the parade began at 9 a.m.');
claim(num('SIN-02') < num('SIN-04'), 'fewer contingents than the year before');

const [FROM, TO] = [9, 23];
const share = (hour: number) => (hour - FROM) / (TO - FROM);
const DAYS = [
  { year: '2026', from: 9, to: 20, groups: num('SIN-02'), said: 'competing groups, from 9 a.m. to before 8 p.m.' },
  { year: '2025', from: 14, to: 23, groups: num('SIN-04'), said: 'groups, from about 2 p.m. to about 11 p.m.' },
];
const HOURS: [number, string][] = [[9, '9 a.m.'], [12, 'noon'], [15, '3'], [18, '6'], [21, '9 p.m.']];

/** One stripe of a ribbon in the wind: ten wide, its top and foot on the same slow wave. */
const lift = (x: number, groups: number) => 14 + 12 * Math.sin((x / (groups * 10)) * Math.PI * 3);
const stripe = (i: number, groups: number) => {
  const [x0, x1] = [i * 10 + 0.7, i * 10 + 9.3];
  const [a, b] = [lift(x0, groups), lift(x1, groups)];
  return `M${x0},${a.toFixed(1)}L${x1},${b.toFixed(1)}V${(b + 72).toFixed(1)}L${x0},${(a + 72).toFixed(1)}Z`;
};

export function Sinulog() {
  return (
    <div className="lay wide side">
      <div className="words">
        <h2 {...reveal(0, 'say')}>Sinulog was over before 8&nbsp;p.m.</h2>
        <p {...reveal(1, 'lede')}>City officials said that had never happened before. The parade set off at 9 in the morning, so that people would not have to wait into the night.</p>
      </div>
      <div className="pic clock">
        {DAYS.map((d, k) => (
          <figure key={d.year} {...reveal(2 + k, `day-${d.year}`)}>
            <figcaption><b>{d.year}</b> {d.groups} {d.said}</figcaption>
            <div className="line" aria-hidden="true" style={vars({ '--from': share(d.from), '--to': share(d.to) })}>
              <svg viewBox={`0 0 ${d.groups * 10} 100`} preserveAspectRatio="none">
                {Array.from({ length: d.groups }, (_, i) => <path key={i} className={`flag f${i % 4}`} style={vars({ '--i': i / d.groups })} d={stripe(i, d.groups)} />)}
              </svg>
            </div>
          </figure>
        ))}
        <div {...reveal(2, 'hours')} aria-hidden="true">{HOURS.map(([h, label]) => <span key={h} style={{ left: `${share(h) * 100}%` }}>{label}</span>)}</div>
      </div>
      <p {...reveal(4, 'aside')}>Each stripe is one group. They show how many, not when each one danced.</p>
    </div>
  );
}

export const SinulogMore = () => (
  <>
    <p>The mayor said the earlier finish was meant to spare devotees and spectators long hours of waiting and fatigue. Three guest groups also performed, for 40 performances in all. <Cite id="SIN-05">SunStar</Cite></p>
    <p>The peak crowd was put at {(num('SIN-01') / 1e6).toFixed(1)} million. That is an estimate of attendance, not a count of different people, and how it was made was not reported. <Cite id="SIN-01">Source</Cite></p>
  </>
);
