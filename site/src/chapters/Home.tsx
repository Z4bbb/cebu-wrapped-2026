import { metric, num, prices } from '../data';
import { useStory } from '../story/context';
import { claim } from './costModel';
import { Choices, Cite, fmt, reveal, useActs, vars } from './kit';

const PICKS = prices.items.filter((i) => i.pick);
const item = (id: string) => { const i = prices.items.find((x) => x.id === id); if (!i) throw new Error(`No price for ${id}`); return i; };
const weigh = (g: number) => (g >= 1000 ? `${(g / 1000).toFixed(2)} kg` : `${Math.round(g)} g`);
claim(item('rice').change_pct > 20, 'regular-milled rice rose by about a quarter');
claim(item('kasim').change_pct < 0 && item('special').change_pct < 0, 'pork kasim and special rice cost a little less');
claim(prices.items.every((i) => Math.abs(i.grams_now - 100000 / i.now) < 1), 'the portions follow from the prices');

const DIAL = 3000;
const turn = (g: number) => (g / DIAL) * 300 - 150;

/** What the pan holds: a plain heap whose area follows the weight. The outline is the year before. */
const heap = (k: number) => `M${150 - 92 * k},26Q${150 - 80 * k},${26 - 84 * k} 150,${26 - 86 * k}T${150 + 92 * k},26Z`;
const change = (before: number, now: number) => { const d = Math.round(now) - Math.round(before); return `${fmt(Math.abs(d))} g ${d < 0 ? 'less' : 'more'} for the same ₱100`; };
const GUESSES: [string, string][] = [['same', 'About the same'], ['less', 'A little less'], ['much', 'Nearly half a kilo less']];
claim(PICKS[0].id === 'rice' && item('rice').grams_before - item('rice').grams_now > 430 && item('rice').grams_before - item('rice').grams_now < 500, '₱100 bought nearly half a kilo less rice');
const SHOWN = ['rice', 'papaya', 'chicken', 'kasim'];
claim(SHOWN.every((id) => PICKS.some((p) => p.id === id)) && item('kasim').grams_now > item('kasim').grams_before, 'the scale is played through things it can weigh, ending on one that gained');
export function Hundred() {
  const { answer, setAnswer, page } = useStory();
  const load = (g: number) => Math.sqrt(g / 3000);
  const said = answer('hundred');
  const open = said !== '';
  const it = PICKS.find((i) => i.id === answer('hundred-item')) ?? PICKS[0];
  // played, the scale weighs three more things: the biggest loss, a small one, and the one that gained
  const mine = useActs((k) => setAnswer('hundred-item', SHOWN[k]), SHOWN.length, 6, 4, open);
  const now = open ? it.grams_now : it.grams_before;
  return (
    <div className="lay split lay-hundred">
      <div className="words">
        {!open && <>
          <h2 {...reveal(0, 'say')}>In {prices.base}, ₱100 bought {weigh(PICKS[0].grams_before).replace(' ', '\u00a0')} of <span className="keep">regular-milled</span> rice. And in {prices.year}?</h2>
          <Choices scene="hundred" options={GUESSES} />
        </>}
        {open && <h2 className="say">What ₱100 got you</h2>}
        {open && !page && (
          <div className="goods" data-hold="" role="group" aria-label="Choose something to weigh">
            {PICKS.map((i) => <button type="button" key={i.id} aria-pressed={i === it} onClick={() => { mine(); setAnswer('hundred-item', i.id); }}>{i.name}</button>)}
          </div>
        )}
        {!open ? null : page
          ? <ul className="portions">{PICKS.map((i) => <li key={i.id}>{i.name}: {weigh(i.grams_before)} in {prices.base}, {weigh(i.grams_now)} in {prices.year}</li>)}</ul>
          : <p className="portion" aria-live="polite"><span>{prices.base}<b>{weigh(it.grams_before)}</b></span><span>{prices.year}<b>{weigh(it.grams_now)}</b></span><em>{change(it.grams_before, it.grams_now)}{it === PICKS[0] && said !== 'none' && `. You guessed: ${GUESSES.find(([id]) => id === said)![1].toLowerCase()}.`}</em></p>}
        <p {...reveal(3, 'aside')}>At the city&rsquo;s average price per kilo, {prices.first_month} to {prices.last_month}. Your suki may differ.</p>
      </div>
      <svg {...reveal(2, 'pic scale')} viewBox="0 -62 300 384" role="img" aria-label={`A kitchen scale. ₱100 of ${it.name.toLowerCase()}: ${weigh(it.grams_before)} in ${prices.base}${open ? `, ${weigh(it.grams_now)} in ${prices.year}` : ''}`}>
        <g><path className="load before" d={heap(load(it.grams_before))} /><path className="load" d={heap(load(now))} /><path className="pan" d="M52,26H248Q240,62 206,62H94Q60,62 52,26Z" /></g><path className="body" d="M142,62h16v24h-16ZM70,86H230L250,318H50Z" />
        <circle className="face" cx="150" cy="198" r="92" />
        {Array.from({ length: 31 }, (_, i) => <path key={i} className={i % 10 ? 'tick' : 'tick big'} d={`M150,${i % 10 ? 118 : 118}V${i % 10 ? 125 : 132}`} transform={`rotate(${turn(i * 100)} 150 198)`} />)}
        {[0, 1, 2, 3].map((k) => { const a = ((turn(k * 1000) - 90) * Math.PI) / 180; return <text key={k} x={150 + 55 * Math.cos(a)} y={204 + 55 * Math.sin(a)}>{k}</text>; })}
        <text className="unit" x="150" y="258">kg</text>
        <path className="hand before" d="M150,198V124" style={vars({ '--turn': `${turn(it.grams_before)}deg` })} />
        <path className="hand" d="M150,210V122" style={vars({ '--turn': `${turn(now)}deg` })} />
        <circle className="pin" cx="150" cy="198" r="7" />
      </svg>
    </div>
  );
}

const ROWS = ['papaya', 'cabbage', 'saba', 'rice', 'beef', 'chicken', 'kasim', 'porkbones', 'special'].map(item);
/** Heights, as shares of the drawing: a price's true place, and the evenly spaced place of its name. */
const [HIGHEST, LOWEST] = [Math.max(...ROWS.map((r) => r.change_pct)), Math.min(...ROWS.map((r) => r.change_pct))];
const level = (pct: number) => Number((5 + ((HIGHEST - pct) / (HIGHEST - LOWEST)) * 85).toFixed(2));
const slot = (i: number) => Number((5 + (i / (ROWS.length - 1)) * 85).toFixed(2));
claim(ROWS.every((r, i) => i === 0 || r.change_pct <= ROWS[i - 1].change_pct), 'the list runs from the biggest rise to the biggest fall');
export function Climb() {
  return (
    <div className="lay split lay-climb">
      <div className="words">
        <h2 {...reveal(0, 'say')}>The cheap things climbed. Some of the dear ones didn&rsquo;t.</h2>
        <p {...reveal(1, 'lede')}>Food in Cebu City cost {num('COL-02-CC')}% more than a year before. For the poorest 30% of households, it was {num('COL-10-CC')}%.</p>
      </div>
      <div {...reveal(2, 'pic climbs')}>
        <svg viewBox="0 0 66 100" preserveAspectRatio="none" aria-hidden="true">
          {ROWS.map((r, i) => <g key={r.id} className={r.change_pct > 0 ? '' : 'fell'} style={vars({ '--i': i })}><path className="lead" d={`M56,${level(r.change_pct)}C61,${level(r.change_pct)} 61,${slot(i)} 66,${slot(i)}`} /><path className="rise" d={`M2,${level(0)}C28,${level(0)} 32,${level(r.change_pct)} 56,${level(r.change_pct)}`} /></g>)}
        </svg>
        {ROWS.map((r, i) => <i key={r.id} className={r.change_pct > 0 ? '' : 'fell'} style={vars({ '--y': level(r.change_pct), '--i': i })} />)}
        <i className="start" style={vars({ '--y': level(0) })} />
        <ul>{ROWS.map((r, i) => <li key={r.id} className={r.change_pct > 0 ? '' : 'fell'} style={vars({ '--y': slot(i), '--i': i })}><span>{r.name}</span> <b>{r.change_pct > 0 ? '+' : '−'}{Math.abs(r.change_pct).toFixed(1)}%</b></li>)}</ul>
        <p aria-hidden="true"><span>{prices.base}</span><span>{prices.year}</span></p>
      </div>
    </div>
  );
}

const BILLS = [['March', 'ELC-01'], ['November', 'ELC-02'], ['December', 'ELC-03']].map(([month, id]) => ({ month, php: Math.round(num(id) * prices.example_kwh) }));
const topBill = Math.max(...BILLS.map((b) => b.php));
claim(BILLS[1].php === topBill && BILLS[2].php > BILLS[0].php, 'the bill peaked in November and stayed above March');
const rates = prices.rates.map((r) => r.php_per_kwh);
claim(prices.rates.length === 12 && Math.min(...rates) === num('ELC-01') && Math.max(...rates) === num('ELC-02'), 'March had the lowest rate of the year and November the highest');
export function Light() {
  return (
    <div className="lay split">
      <div className="words">
        <h2 {...reveal(0, 'say')}>And the light bill.</h2>
        <p {...reveal(1, 'lede')}>The same {prices.example_kwh} kilowatt-hours cost ₱{fmt(BILLS[0].php)} in March, the year&rsquo;s lowest month, and ₱{fmt(BILLS[1].php)} in November, its highest.</p>
        <p {...reveal(3, 'aside')}>An example, not an average bill. {metric('ELC-01').geography.split(' (')[0]}, which is wider than Cebu City.</p>
      </div>
      <ul {...reveal(2, 'pic bills')}>
        {BILLS.map((b, i) => <li key={b.month} style={vars({ '--i': i })}><b>₱{fmt(b.php)}</b><i style={vars({ '--h': b.php / topBill })} /><span>{b.month}</span></li>)}
      </ul>
    </div>
  );
}

export const HundredMore = () => (
  <p>Average retail prices in the City of Cebu, from the Philippine Statistics Authority: the mean of {prices.months} months in each year. ₱100 divided by that price gives the weight. <Cite id="RET-RICE">See the table</Cite></p>
);
export const ClimbMore = () => (
  <>
    <p>{ROWS.map((r) => `${r.name}: ₱${r.before.toFixed(2)} to ₱${r.now.toFixed(2)} a kilo`).join('. ')}.</p>
    <p>These nine are chosen to show both ends, not to average out. Overall, prices in the city rose {num('COL-01-CC')}%, against {num('COL-01-PH')}% nationally; food rose {num('COL-02-PH')}% nationally. December is not yet published.</p>
  </>
);
export const LightMore = () => (
  <p>The rate per kilowatt-hour, with all charges, was <Cite id="ELC-01">₱{num('ELC-01')} in March</Cite>, <Cite id="ELC-02">₱{num('ELC-02')} in November</Cite> and <Cite id="ELC-03">₱{num('ELC-03')} in December</Cite>. The March rate is from a table that a solar company, GoSolar PH, compiled from the utility&rsquo;s rate cards. Over the year to November, electricity in Cebu City averaged {num('COL-06-CC')}% more than in the same months of 2025.</p>
);
