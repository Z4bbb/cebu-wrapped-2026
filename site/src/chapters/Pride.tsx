import { num } from '../data';
import { claim } from './costModel';
import { Cite, fmt, Giant, reveal, vars, waves } from './kit';

const marchers = num('PRI-01');
const PER = 100;
claim(marchers > 20000, 'more than 20,000 people were registered');

const STRIPES = ['#c8342f', '#e07b1f', '#ecc52f', '#2f7d46', '#28569c', '#6b3a86'];
/** Every figure stays in view; only the flag runs off the sides. One figure is a hundred people. */
export function Parade({ width: W, rows, className, flag = true }: { width: number; rows: number; className: string; flag?: boolean }) {
  const count = Math.round(marchers / PER);
  const wave = (x: number) => 60 + (W / 34) * Math.sin((x / 1200) * Math.PI * 3.1 + 0.4) + (W / 90) * Math.sin((x / 1200) * Math.PI * 7);
  const band = (from: number, to: number) => {
    const xs = Array.from({ length: 141 }, (_, i) => -900 + (i * (W + 1800)) / 140);
    return `M${xs.map((x) => `${x.toFixed(1)},${(wave(x) + from).toFixed(1)}`).join('L')}L${xs.reverse().map((x) => `${x.toFixed(1)},${(wave(x) + to).toFixed(1)}`).join('L')}Z`;
  };
  const step = (W - 24) / (Math.ceil(count / rows) - 0.5);
  return (
    <svg className={`pic parade ${className}`} viewBox={`0 0 ${W} ${190 + rows * 33}`} role="img" aria-hidden={!flag || undefined} aria-label={`A long rainbow flag over ${count} small figures, one for every ${PER} people`}>
      {flag && <g className="banner">{STRIPES.map((c, i) => <path key={c} fill={c} d={band(i * 13, (i + 1) * 13 + 0.6)} />)}</g>}
      {waves(Array.from({ length: count }, (_, i) => {
        const row = i % rows;
        const x = 12 + (Math.floor(i / rows) + (row % 2) * 0.5) * step + ((i * 37) % 7) - 3;
        const y = wave(x) + 104 + row * 32 + ((i * 53) % 10);
        return `M${(x - 6).toFixed(1)},${y.toFixed(1)}a6,6 0 1 0 12,0a6,6 0 1 0-12,0M${(x - 7).toFixed(1)},${(y + 25).toFixed(1)}v-9q0-7 7-7t7,7v9Z`;
      })).map((d, k, all) => <path key={k} className="person" style={vars({ '--i': k / all.length })} d={d.join('')} />)}
    </svg>
  );
}

export function Pride() {
  return (
    <div className="lay wide side lay-pride">
      <div className="words">
        <h2 {...reveal(0, 'say')}><Giant from={0}>{fmt(marchers)}</Giant> people were registered to march in Cebu&rsquo;s first Grand Pride Parade.</h2>
        <p {...reveal(1, 'lede')}>They came from across the province, with families, students and allies. {num('PRI-02')} barangays in the city took part.</p>
      </div>
      <Parade width={1200} rows={4} className="for-wide" /><Parade width={560} rows={9} className="for-narrow" />
      <p {...reveal(3, 'aside')}>Each figure is {PER} registered marchers, by the organizers&rsquo; count.</p>
    </div>
  );
}

export const PrideMore = () => (
  <>
    <p>The figure is <Cite id="PRI-01">registrations</Cite>, from groups and individuals, not a head count on the road. The organizer is the Cebu Pride Movement.</p>
    <p>The report gives the number of barangays taking part as {num('PRI-02')}, but gives the city&rsquo;s total as 81. It has 80. No list was published, so we cannot say which ones joined.</p>
  </>
);
