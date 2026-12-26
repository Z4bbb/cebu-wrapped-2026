import type { ReactNode } from 'react';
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
  const mineNow = useActs((k) => setAnswer('turns', DAYS[k].id), DAYS.length, 8, 4.5);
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

/** How long each kind lasted, all three on one scale. */
const Length = ({ hours, children }: { hours: number; children: ReactNode }) => <span className="length"><i style={vars({ '--w': hours / 8 })} />{children}</span>;
export function Kinds() {
  return (
    <div className="lay wide lay-kinds">
      <h2 {...reveal(0, 'say')}>Not every brownout was the same kind.</h2>
      <ol className="pic three">
        <li {...reveal(1)}><b>Planned</b><Length hours={8}>eight hours or longer, most of them</Length><p>New poles, lines and repairs, a few streets at a time. The power company announced at least {num('PWR-14')} of these for places in Cebu City.</p></li>
        <li {...reveal(2)}><b>By turns</b><Length hours={num('PWR-05')}>about an hour each, at first</Length><p>Too little power for the whole Visayas. Announced the same day, by the hour, and moved from place to place.</p></li>
        <li {...reveal(3)}><b>Sudden</b><Length hours={num('PWR-09') / 60}>about {num('PWR-09')} minutes</Length><p>On 19 May a line from Leyte tripped. At least {num('PWR-08')} barangays north of the city lost power.</p></li>
      </ol>
      <p {...reveal(4, 'aside')}>We found no public total of the year&rsquo;s outages, or of the homes affected.</p>
    </div>
  );
}

const OUTS: [string, number, string][] = [
  ['May', num('PWR-05'), 'about an hour'],
  ['3 September', num('PWR-10'), 'around two hours in places'],
  ['Longest warned of', num('PWR-11'), 'two and a half hours'],
];
export function Longer() {
  return (
    <div className="lay split">
      <div className="words">
        <h2 {...reveal(0, 'say')}>From 24 August, it was called a daily occurrence.</h2>
        <p {...reveal(1, 'lede')}>That month, traffic lights had gone dark along Colon Street and Osmeña Boulevard. Officers directed the cars by hand.</p>
        <p {...reveal(4, 'turn')}>On 3 September, the day of the longer cuts, classrooms were already empty. That was the smoke.</p>
      </div>
      <ul {...reveal(2, 'pic outs')}>
        {OUTS.map(([when, hours, what], i) => <li key={what} style={vars({ '--i': i })}><p><b>{when}</b> {what}</p><i style={vars({ '--w': hours / 3 })} /></li>)}
        <li className="outs-hours" aria-hidden="true">{[0, 1, 2, 3].map((h) => <span key={h} style={vars({ '--w': h / 3 })}>{h ? `${h} h` : 'Lights out'}</span>)}</li>
      </ul>
    </div>
  );
}

export const TurnsMore = () => (
  <>
    <p>The utility names &ldquo;portions of&rdquo; a barangay, so a dark shape was not all dark. The lists: {DAYS.map((d, i) => <span key={d.id}>{i > 0 && '; '}<Link url={event(d.id).url}>{d.label}</Link></span>)}. Names shared with another city, such as Banilad in May, are left off. The national register calls Santo Niño &ldquo;Central&rdquo;.</p>
    <p>To 3 September the grid operator had issued <Cite id="PWR-01">{num('PWR-01')} yellow and {num('PWR-02')} red alerts</Cite>. Those cover all the Visayas; an alert is not a blackout on your street. Officials blamed power plants that had broken down, not the lines in the city.</p>
  </>
);
export const KindsMore = () => (
  <p>We counted <Cite id="PWR-14">Visayan Electric&rsquo;s weekly notices</Cite> from 4 January to 23 December, one for each job, place and time, and left out those marked cancelled. No notice was found for 13 to 19 September. They say what was planned, not what happened. The 19 May outage reached <Cite id="PWR-08">Mandaue, Consolacion and Liloan</Cite>, not Cebu City.</p>
);
export const LongerMore = () => (
  <>
    <p>&ldquo;A daily occurrence in Cebu&rdquo; is <Cite id="PWR-07">InsiderPH&rsquo;s description</Cite> in early September, for an area wider than the city. We found no day-by-day record, and no report of the day it ended. Alerts were still being issued in November.</p>
    <p>On 3 September Visayan Electric had to <Cite id="PWR-10">cut about 130 megawatts</Cite>. The traffic lights were reported by <Cite id="PWR-12">The Freeman</Cite> on 12 August. Classes were suspended <Cite id="PWR-13">because of haze</Cite>, not because of the brownouts.</p>
  </>
);
