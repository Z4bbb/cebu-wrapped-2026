import { metric, num } from '../data';
import { claim } from './costModel';
import { Cite, Giant, reveal, vars } from './kit';
import { JeepneyShape } from './March';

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
/** What the bureau named: vehicles, industry, and other sources. How much came from each was not said, so nothing here is a count. */
const CLOUD = [[196, 62, 30], [232, 40, 36], [276, 34, 40], [322, 44, 34], [360, 30, 28], [150, 84, 20], [398, 46, 20]];
const FromHere = () => (
  <svg {...reveal(1, 'pic from-here')} viewBox="0 0 460 300" aria-hidden="true">
    <g className="cloud">{CLOUD.map(([x, y, r], i) => <circle key={x} style={vars({ '--i': i })} cx={x} cy={y} r={r} />)}<path d="M172,150q-14-34 8-62h34q-18,30-6,62Z" /></g>
    <path className="body" d="M170,284V150h36v66l44-28v28l44-28v28l44-28v96Z" />{[232, 268, 304].map((x) => <rect key={x} className="glass" x={x - 8} y="240" width="18" height="18" rx="2" />)}
    <path className="body far" d="M350,284v-74h44v74ZM400,284V170h44v114Z" />{[186, 208, 230, 252].map((y) => <path key={y} className="slit" d={`M410,${y}h24`} />)}
    <g transform="translate(4 222) scale(2.050)"><JeepneyShape /></g>
    <rect className="way" y="284" width="460" height="8" rx="4" />
  </svg>
);
export function Source() {
  return (
    <div className="lay split lay-haze">
      <div className="words">
        <h2 {...reveal(0, 'say')}>On 7 October, the air was &ldquo;very unhealthy&rdquo; again. This time it came from here.</h2>
        <p {...reveal(1, 'lede')}>The Environmental Management Bureau said it was &ldquo;driven entirely by local factors&rdquo;: vehicles, industry and other sources in the area.</p>
        <p {...reveal(2, 'aside')}>It found no evidence that smoke from Indonesia was part of it.</p>
      </div>
      <FromHere />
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
