import { HEIGHT, silhouette, WIDTH } from '../components/cityShape';
import { metric, num } from '../data';
import { claim } from './costModel';
import { Cite, fmt, reveal } from './kit';

// This chapter is deliberately still: no clue, no question, no sound, no share image, no names or photographs of the dead.
const road = num('GAR-01');
const length = num('GEO-LEN');
claim(num('BIN-01') === 36 && num('BIN-06') === 1, 'the count of 36 does not include the volunteer rescuer');
claim(road / length > 2 && road / length < 2.5, 'the haul is more than twice the length of the city');
/** How wide the city is on that scale, in kilometers. */
const WIDE = (length * WIDTH) / HEIGHT;
claim(num('GAR-03') === 3, 'three bid openings drew no bidder');
claim(metric('BIN-08').data_class === 'projection', 'going back to Binaliw is a hope, not a schedule');

export function Binaliw() {
  return (
    <div className="lay split">
      <div className="words">
        <p {...reveal(0, 'lede')}>Go back to 8 January. It was the same day as the walk.</p>
        <h2 {...reveal(1, 'say')}>Shortly before 5&nbsp;p.m., the Binaliw landfill collapsed.</h2>
        <p {...reveal(2, 'lede')}>Thirty-six people who worked there died. Eighteen others were injured.</p>
        <p {...reveal(3, 'lede')}>A volunteer rescuer also died, it was later reported.</p>
        <p {...reveal(4, 'aside')}>The cause has not been formally established.</p>
      </div>
      <div className="map-slot" data-slot="" />
    </div>
  );
}

export function After() {
  return (
    <div className="lay wide side">
      <div className="words">
        <h2 {...reveal(0, 'say')}>From late February, the city&rsquo;s garbage went to Aloguinsan, {road}&nbsp;kilometers away.</h2>
        <p {...reveal(1, 'lede')}>A nearer landfill, in Consolacion, had just turned the trucks away.</p>
      </div>
      <svg {...reveal(1, 'pic road')} preserveAspectRatio="xMinYMid" viewBox={`0 -1 ${road + 2} ${length + 8}`} role="img" aria-label={`Cebu City, about ${length} kilometers from north to south, standing beside a road of ${road} kilometers, both to one scale`}>
        <g transform={`scale(${length / HEIGHT})`}><path className="whole" d={silhouette} /></g>
        <text x={WIDE + 1.5} y={length * 0.42}>Cebu City</text><text className="soft" x={WIDE + 1.5} y={length * 0.42 + 2.8}>about {length} km, north to south</text>
        <path className="way" pathLength={1} d={`M.6,${length + 1.8}H${road - 0.6}`} />
        <text className="far" x="0" y={length + 6}>{road} km by road to Aloguinsan</text>
      </svg>
      <div className="columns">
        <p {...reveal(2, 'lede')}>The city set aside ₱{num('GAR-08')} billion for garbage this year. Three times it opened bidding for a disposal contractor, and nobody bid.</p>
        <p {...reveal(3, 'lede')}>In December, the city said it hoped to use Binaliw again early next year.</p>
      </div>
    </div>
  );
}

export const BinaliwMore = () => (
  <>
    <p>The 36 are the people found at the site. The rescuer&rsquo;s death was reported in August and is not part of that count. We do not publish names, ages or photographs of the dead.</p>
    <p>We found no final official report on the cause. The walk and the collapse share a date. Nothing else links them.</p>
  </>
);
export const AfterMore = () => (
  <>
    <p>Consolacion&rsquo;s landfill turned city trucks away on 20 February over an unsigned payment agreement, and the long haul began. By December it cost about <Cite id="GAR-02">₱{fmt(num('GAR-02'))} a ton</Cite>.</p>
    <p>Before the three openings that drew nobody, one in May had a single bidder, who was disqualified. The ₱{num('GAR-08')} billion is a budget, not audited spending.</p>
    <p>Going back to Binaliw <Cite id="BIN-08">depends on money</Cite> the city owes the operator. By August the landfill had been allowed to take in up to {num('BIN-05')} tons a day.</p>
  </>
);
