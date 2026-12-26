import { shapes } from '../components/cityShape';
import { mentions, metric, num } from '../data';
import { useStory } from '../story/context';
import { claim } from './costModel';
import { Cite, Link, reveal, useActs, vars } from './kit';

/** Days whose lists of barangays we could read in full. `was` says whether the cuts were reported as carried out or only as possible. */
const DAYS = [
  { id: 'brownout-0513', label: '13 May', was: 'Reported as carried out.' },
  { id: 'brownout-0528', label: '28 May', was: 'A warning. We could not confirm which cuts followed.' },
  { id: 'brownout-0529', label: '29 May', was: 'A warning. We could not confirm which cuts followed.' },
  { id: 'brownout-0817', label: '17 August', was: 'Reported while it was under way.' },
];
const lists = mentions.by_psgc as Record<string, string[]>;
/** The barangays named, at least in part, on one day's list. The page view shows the first. */
export const namedOn = (day: string) => new Set(Object.keys(lists).filter((p) => lists[p].includes(DAYS.some((d) => d.id === day) ? day : DAYS[0].id)));
const event = (id: string) => mentions.events.find((e) => e.id === id)!;
const options = [...shapes].sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));

claim(DAYS.every((d) => event(d.id)), 'every day on the switch has a source');
claim(namedOn('brownout-0817').size === 25 && shapes.length === 80, '25 of 80 barangays are on the August schedule');
claim(num('PWR-05') === 1 && num('PWR-10') === 2 && num('PWR-11') === 2.5, 'brownouts went from about one hour to around two, and up to two and a half were announced');
claim(metric('PWR-07').value === '24 Aug 2026', 'brownouts were called daily from 24 August');
claim(metric('PWR-08').geography.includes('not Cebu City'), 'the sudden outage of 19 May was north of the city');

export function Turns() {
  const { answer, setAnswer, page } = useStory();
  const day = DAYS.find((d) => d.id === answer('turns')) ?? DAYS[0];
  // played, the map goes through the four days
  const mineNow = useActs((k) => setAnswer('turns', DAYS[k].id), DAYS.length, 6, 3.6);
  const mine = answer('turns-mine');
  const name = shapes.find((s) => s.psgc === mine)?.name;
  const on = DAYS.filter((d) => lists[mine]?.includes(d.id)).map((d) => d.label);
  return (
    <div className="lay split lay-turns">
      <div className="words">
        <h2 {...reveal(0, 'say')}>The power went out by turns.</h2>
        <p {...reveal(1, 'lede')}>The Visayas ran short of electricity. Areas were switched off, usually for about an hour each, so the whole grid would not fail.</p>
        {!page && (
          <div {...reveal(2, 'goods')} data-hold="" role="group" aria-label="Choose a day">
            {DAYS.map((d) => <button type="button" key={d.id} aria-pressed={d === day} onClick={() => { mineNow(); setAnswer('turns', d.id); }}>{d.label}</button>)}
          </div>
        )}
        <p {...reveal(2, 'aside')} aria-live="polite"><b>{day.label}: {namedOn(day.id).size} barangays named,</b> dark on the map, at least in part. {day.was}</p>
        {!page && (
          <div {...reveal(3, 'finder')} data-hold="">
            <select aria-label="Find your barangay" value={mine} onChange={(e) => { mineNow(); setAnswer('turns-mine', e.target.value); }}>
              <option value="">Find your barangay</option>
              {options.map((s) => <option key={s.psgc} value={s.psgc}>{s.name}</option>)}
            </select>
            <p aria-live="polite">{name ? on.length ? <><b>{name}</b>: {on.join(', ')}.</> : <><b>{name}</b>: not on these lists, but it may have lost power.</> : 'Four days, not every brownout.'}</p>
          </div>
        )}
      </div>
      <div className="map-slot" data-slot="" />
    </div>
  );
}

/** From twelve to an hour, as far out as the marks. */
const wedge = (hours: number) => { const a = (hours * Math.PI) / 6; return `M0,0V-40A40,40 0 0 1 ${(40 * Math.sin(a)).toFixed(2)},${(-40 * Math.cos(a)).toFixed(2)}Z`; };
/** A clock face with the hours without power filled in, from twelve. */
const Dial = ({ hours }: { hours: number }) => (
  <svg className="dial" viewBox="-50 -50 100 100" style={vars({ '--turn': `${hours * 30}deg` })} aria-hidden="true">
    <circle className="face" r="48" />
    <clipPath id={`hours-${hours}`}><path d={wedge(hours)} /></clipPath><g clipPath={`url(#hours-${hours})`}><path className="gone" d={wedge(hours)} /></g>
    {Array.from({ length: 12 }, (_, h) => <path key={h} className={h % 3 ? 'tick' : 'tick big'} d={`M0,-44V${h % 3 ? -40 : -37}`} transform={`rotate(${h * 30})`} />)}
    <path className="to-hand" d="M0,0V-34" />
  </svg>
);

const OUTS: [string, number, string][] = [
  ['May', num('PWR-05'), 'about an hour'],
  ['3 September', num('PWR-10'), 'around two hours in places'],
  ['Longest warned of', num('PWR-11'), 'two and a half hours'],
];
export function Longer() {
  return (
    <div className="lay split lay-longer">
      <div className="words">
        <h2 {...reveal(0, 'say')}>From 24 August, brownouts were called a daily occurrence.</h2>
        <p {...reveal(4, 'lede')}>On 30 September, the region&rsquo;s development council asked the President to declare a power emergency in Cebu and Bohol. We found no report of an answer.</p>
        <p {...reveal(4, 'aside')}>The dark part of each clock is time without power.</p>
      </div>
      <ul {...reveal(0, 'pic outs')}>
        {OUTS.map(([when, hours, what], i) => <li key={what} style={vars({ '--i': i })}><Dial hours={hours} /><p><b>{when}</b> {what}</p></li>)}
      </ul>
    </div>
  );
}

export const TurnsMore = () => (
  <>
    <p>Not every brownout was the same kind, and we found no public total of the year&rsquo;s outages, or of the homes affected.</p>
    <ul>
      <li><b>By turns</b>, shown here: too little power for the whole Visayas. Announced the same day, by the hour, for about an hour each at first.</li>
      <li><b>Planned</b>: new poles, lines and repairs, a few streets at a time, most for eight hours or longer. We counted <Cite id="PWR-14">at least {num('PWR-14')} of these</Cite> for places in Cebu City in Visayan Electric&rsquo;s weekly notices, 4 January to 23 December. No notice was found for 13 to 19 September. They say what was planned, not what happened.</li>
      <li><b>Sudden</b>: on 19 May a line from Leyte tripped, and at least <Cite id="PWR-08">{num('PWR-08')} barangays north of the city</Cite>, in Mandaue, Consolacion and Liloan, lost power for about {num('PWR-09')} minutes.</li>
    </ul>
    <p>The utility names &ldquo;portions of&rdquo; a barangay, so a dark shape was not all dark. The lists: {DAYS.map((d, i) => <span key={d.id}>{i > 0 && '; '}<Link url={event(d.id).url}>{d.label}</Link></span>)}. Names shared with another city, such as Banilad in May, are left off. The national register calls Santo Niño &ldquo;Central&rdquo;.</p>
    <p>To 3 September the grid operator had issued <Cite id="PWR-01">{num('PWR-01')} yellow and {num('PWR-02')} red alerts</Cite>. Those cover all the Visayas; an alert is not a blackout on your street. Officials blamed power plants that had broken down, not the lines in the city.</p>
  </>
);
export const LongerMore = () => (
  <>
    <p>&ldquo;A daily occurrence in Cebu&rdquo; is <Cite id="PWR-07">InsiderPH&rsquo;s description</Cite> in early September, for an area wider than the city. We found no day-by-day record, and no report of the day it ended. Alerts were still being issued in November.</p>
    <p>On 3 September Visayan Electric had to <Cite id="PWR-10">cut about 130 megawatts</Cite>. Traffic lights had gone dark in August on Colon Street, Osmeña Boulevard and P. del Rosario Street, <Cite id="PWR-12">The Freeman</Cite> reported. Classes were suspended <Cite id="PWR-13">because of haze</Cite>, not because of the brownouts.</p>
    <p>The Regional Development Council&rsquo;s <Cite id="PWR-15">request</Cite> was to speed up new power plants and lines. One newspaper wrote that the council had declared the emergency itself, but it takes formal action by the Office of the President. Looked for up to 26 December.</p>
  </>
);
