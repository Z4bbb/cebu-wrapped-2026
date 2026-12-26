import { metric, num } from '../data';
import { claim } from './costModel';
import { Cite, Giant, reveal, vars } from './kit';

const [first, peak, emergency] = [num('HAZ-01'), num('HAZ-03'), num('HAZ-04')];
claim(emergency - peak === 5, 'the haze peaked five points below the Emergency class');
claim(metric('HAZ-05').value === 'local', 'the bureau called the October pollution local');

export function Haze() {
  return (
    <div className="lay split lay-haze">
      <div className="words">
        <h2 {...reveal(0, 'say')}>The number was <Giant>{String(first)}</Giant></h2>
        <p {...reveal(1, 'lede')}>That was Metro Cebu&rsquo;s air quality index on 2 September. Smoke had come from forest fires in Indonesia, and three cities stopped in&#8209;person classes.</p>
        <p {...reveal(2, 'lede')}>On 20 September it reached {peak}. At {emergency}, it would have been an emergency.</p>
        <div {...reveal(2, 'meter')} aria-hidden="true">
          <u style={vars({ '--at': peak / emergency })} />
          {[first, peak].map((n) => <i key={n} style={vars({ '--at': n / emergency })}><b>{n}</b></i>)}
          <span>0</span><span>Emergency, {emergency}</span>
        </div>
      </div>
    </div>
  );
}
export function Source() {
  return (
    <div className="lay split lay-haze">
      <div className="words">
        <h2 {...reveal(0, 'say')}>On 7 October, the air was &ldquo;very unhealthy&rdquo; again. This time it came from here.</h2>
        <p {...reveal(1, 'lede')}>The Environmental Management Bureau said it was &ldquo;driven entirely by local factors&rdquo;: vehicles, industry and other sources in the area.</p>
        <p {...reveal(2, 'aside')}>It found no evidence that smoke from Indonesia was part of it.</p>
      </div>
    </div>
  );
}

export const HazeMore = () => (
  <>
    <p>The three cities were Cebu City, Lapu-Lapu and Talisay. The index is for Metro Cebu, not the city alone. The {peak} was <Cite id="HAZ-04">one hourly reading</Cite>, at 1 a.m., and the highest reported.</p>
    <p>We found no published count of illnesses tied to the haze, so none is given here.</p>
  </>
);
export const SourceMore = () => (
  <p>The bureau said cool night air had also held fine particles near the ground. The statement is about that morning, not every day since. <Cite id="HAZ-05">SunStar</Cite></p>
);
