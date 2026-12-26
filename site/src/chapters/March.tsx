import { metric, num } from '../data';
import { claim } from './costModel';
import { Cite, Giant, reveal, vars } from './kit';

const [low, high] = metric('STR-01').value.split(' to ').map(Number);
const [before, most] = metric('JEE-04').value.split(' to ').map(Number);
const now = num('JEE-02');
claim(low === 60 && high === 70, 'the organisers said 60 to 70 percent');
claim(before === 1000 && most === 1500 && now === 200, 'take-home pay fell from around 1,000 to 1,500 pesos to about 200');
claim(num('TRN-01') - num('TRN-00') === 1, 'the minimum fare rose by one peso');

/** A jeepney from the side: the long low body with its open windows and painted stripe, the rack on the roof, the hood out front. 66 by 32. */
export const JeepneyShape = () => (
  <>
    <rect className="body" x="9" y="1" width="27" height="2" rx="1" /><path className="body" d="M12,2v4M22,2v4M33,2v4" />
    <path className="body" d="M4,5H44.5q2,0 2.7,1.8L49.5,13H59q4,0 4.4,4l.6,6q.2,2-2,2H4Q2,25 2,23V7Q2,5 4,5Z" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} className="glass" x={5 + i * 7.2} y="8" width="5.8" height="5.5" rx="1.2" />)}
    <path className="glass" d="M41.2,9.2q0-1.2 1.2-1.2H44q.9,0 1.2.8l1.4,3.7q.4,1-.8,1H42.4q-1.2,0-1.2-1.2Z" />
    <rect className="glass" x="5" y="17.4" width="44" height="1.5" rx=".75" />
    <circle className="wheel" cx="13" cy="25" r="4.8" /><circle className="wheel" cx="53" cy="25" r="4.8" />
  </>
);
const Jeepney = ({ is = '', i }: { is?: '' | 'gone' | 'maybe'; i: number }) => <svg className={`jeep ${is}`} style={vars({ '--i': i })} viewBox="0 0 66 32" aria-hidden="true"><JeepneyShape /></svg>;
const Street = ({ gone, maybe }: { gone: number; maybe: number }) => (
  <div className="jeeps">{Array.from({ length: 10 }, (_, i) => <Jeepney key={i} i={i} is={i < gone ? 'gone' : i < gone + maybe ? 'maybe' : ''} />)}</div>
);

export function Accounts() {
  return (
    <div className="lay wide side">
      <div className="words">
        <h2 {...reveal(0, 'say')}>Same strike, two accounts.</h2>
        <p {...reveal(1, 'lede')}>Fuel had become too expensive, drivers&rsquo; groups said. They stopped work on 19 March, and again on 27 March. This is what each side said about that second morning.</p>
      </div>
      <div className="pic accounts">
        <figure {...reveal(2)}>
          <Street gone={low / 10} maybe={(high - low) / 10} />
          <figcaption><b>Piston Cebu, which led it</b>It said {low} to {high}% of service was disrupted.</figcaption>
        </figure>
        <figure {...reveal(3)}>
          <Crossing />
          <figcaption><b>The city&rsquo;s transport office</b>It said it saw no &ldquo;significant changes&rdquo; at key intersections, 6 to 9&nbsp;a.m.</figcaption>
        </figure>
      </div>
      <p {...reveal(4, 'aside')}>They were not measuring the same thing, and we could not settle it from the record.</p>
    </div>
  );
}

/** Two streets meeting: where the transport office said it looked. No vehicles, because it gave no count. */
const Crossing = () => (
  <svg className="crossing" viewBox="0 0 330 74" aria-hidden="true">
    <path className="street" d="M0,37H330M165,0V74" />
    <path className="dash" d="M8,37H128M202,37H322" />
    <path className="stop" d="M138,20V54M192,20V54M148,10H182M148,64H182" />
  </svg>
);

/** Hundred-peso notes. Every row has the same fifteen places, so what is missing in April is as plain as what is left. */
const Notes = ({ sure, maybe = 0 }: { sure: number; maybe?: number }) => (
  <div className="notes-row" aria-hidden="true">{Array.from({ length: most / 100 }, (_, i) => <i key={i} className={i < sure ? '' : i < sure + maybe ? 'maybe' : 'none'} style={vars({ '--i': i })}>{i < sure + maybe && 100}</i>)}</div>
);
export function Fuel() {
  return (
    <div className="lay split lay-pay">
      <div className="words">
        <h2 {...reveal(0, 'say')}>In April, many modern jeepney drivers struggled to take home <Giant>{`₱${now}`}</Giant> a day, a transport leader said.</h2>
        <p {...reveal(1, 'lede')}>Before the fuel spike, it was around ₱1,000 to ₱1,500.</p>
        <p {...reveal(2, 'lede')}>Transport leaders put the drop in vehicles on the road at about {num('JEE-01')}%.</p>
      </div>
      <div className="pic pay">
        <figure {...reveal(2)}><figcaption>A day&rsquo;s pay before</figcaption><Notes sure={before / 100} maybe={(most - before) / 100} /></figure>
        <figure {...reveal(3)}><figcaption>A day&rsquo;s pay in April</figcaption><Notes sure={now / 100} /></figure>
      </div>
    </div>
  );
}

export const AccountsMore = () => (
  <>
    <p>The organisers&rsquo; figure came from <Cite id="STR-01">their own 7:30 a.m. assessment</Cite>, and differed widely by route. The transport office disputed it, and said its monitoring showed little difference from a day without a strike. The first strike was on <Cite id="STR-03">19 March</Cite>.</p>
    <p>Between the two, on 24 March, the President declared <Cite id="STR-04">a state of national energy emergency</Cite>.</p>
    <p>The ten jeepneys stand for the whole: the faded ones are the share the organisers said was disrupted, and the one between is the gap between 60 and 70 percent. The transport office gave no count, so its side shows only an intersection.</p>
  </>
);
export const FuelMore = () => (
  <>
    <p>These are <Cite id="JEE-02">transport leaders&rsquo; accounts</Cite> for Cebu, wider than the city, not a survey of drivers. The pay is for modern jeepney drivers, after expenses, as described by the president of the Cebu Federation of Transport Cooperatives. They also said fewer people were riding, as offices moved to work from home.</p>
    <p>In April, diesel in Cebu City cost <Cite id="COL-DSL-APR">{num('COL-DSL-APR')}% more</Cite> than a year earlier, by the official price index. The minimum jeepney fare went from ₱{num('TRN-00')} to <Cite id="TRN-01">₱{num('TRN-01')}</Cite> in late September.</p>
  </>
);
