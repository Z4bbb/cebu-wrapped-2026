import { metric, num } from '../data';
import { DOT } from '../story/CityLayer';
import { claim } from './costModel';
import { Cite, fmt, Giant, reveal } from './kit';

export const walkers = num('FIE-01');
claim(walkers === 240000 && num('FIE-02') === 160000 && metric('FIE-02').source.includes('police'), 'the two years are estimates from two offices');
claim(metric('FIE-05').value === '4:20 a.m.', 'the walk began at about 4:20 a.m.');

export function Walk() {
  return (
    <div className="lay split lay-giant">
      <div className="words">
        <h2 {...reveal(0, 'say')}>About <Giant steady from={num('FIE-02')}>{fmt(walkers)}</Giant> people joined a walk that began before sunrise.</h2>
        <p {...reveal(2, 'lede')}>The Walk with Jesus follows Osmeña Boulevard, from Fuente Osmeña to the Basilica del Santo Niño.</p>
        <p {...reveal(3, 'aside')}>One light is {fmt(DOT)} people. The city&rsquo;s estimate for those on foot. The year before, the police estimate was {fmt(num('FIE-02'))}.</p>
        <p {...reveal(5, 'turn')}>Ten days later, the streets filled again, in daylight.</p>
      </div>
      <div className="map-slot" data-slot="" />
    </div>
  );
}

export const WalkMore = () => (
  <>
    <p>The estimate came from the city disaster office, which said it multiplied the area filled by how tightly people stood. It leaves out those already inside the Basilica. <Cite id="FIE-05">Cebu Daily News</Cite></p>
    <p>The <Cite id="FIE-02">2025 figure</Cite> came from the city police, so the difference between the two years is not a measured rise.</p>
    <p>The map draws Osmeña Boulevard between the two reported end points. It is a guide, not a survey of the route. Street line: OpenStreetMap contributors.</p>
  </>
);
