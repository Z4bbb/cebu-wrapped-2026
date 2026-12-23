import { courts, metric, num } from '../data';
import { useStory } from '../story/context';
import { claim } from './costModel';
import { BOX, PLAN } from './court';
import { Choices, Cite, fmt, Giant, reveal, vars } from './kit';

const total = num('CRT-01');
claim(total === courts.courts, 'every court on the map is on the list');
claim(courts.spots.reduce((a, s) => a + s.courts, 0) === total, 'the marks add up to the headline');
claim(metric('PLA-04').value === '18 Dec 2026', 'the Mabolo hearing was set for 18 December');

const GUESSES: [string, string][] = [['low', '40'], ['mid', '90'], ['high', '150']];
/** The count running along a line, past the reader's guess. It keeps time with the marks landing on the map. */
const Reach = ({ guess }: { guess: number }) => (
  <div className="reach" role="img" aria-label={guess ? `You guessed ${guess}. The count is ${total}.` : `The count is ${total}.`}>
    <i />{guess > 0 && <span style={vars({ '--at': guess / total })}>{guess < total - 10 ? `Your guess, ${guess}` : `Your guess, ${guess}. Very close.`}</span>}
  </div>
);
export function Courts() {
  const said = useStory().answer('courts');
  const open = said !== '';
  return (
    <div className={`lay split lay-courts ${open ? 'open' : ''}`}>
      <div className="words">
        {!open && <>
          <h2 className="say">By November, how many pickleball courts were listed in Cebu City?</h2>
          <p className="lede">Take a guess. Then watch the map.</p>
          <Choices scene="courts" options={GUESSES} sound="ball" />
        </>}
        {open && <>
          <h2 className="say">At least <Giant steady from={0}>{String(total)}</Giant> pickleball courts were listed in Cebu City.</h2>
          <Reach guess={Number(GUESSES.find(([id]) => id === said)?.[1] ?? 0)} />
          <p className="lede">Each mark is one of them. {courts.spots[0].place} has the most, with {courts.spots[0].courts}.</p>
          <p className="aside">Cebu City only. Marks are gathered by barangay, not placed on the exact street. A directory is not a census: some listings do not say how many courts they have.</p>
        </>}
      </div>
      <div className="map-slot" data-slot="" />
    </div>
  );
}

const SIDES: [string, string][] = [
  ['Safety', 'A councilor asked for inspections of courts inside warehouses. We found no published result.'],
  ['Space', 'The city studied opening public courts at South Road. No decision had been reported.'],
  ['Quiet', 'In Mabolo, parishioners questioned a court planned behind their church. The hearing was set for 18 December.'],
  ['Cost', `One player began with two paddles for about ₱${fmt(num('CRT-07'))}. Within a month, one more, for ₱${fmt(num('CRT-08'))}.`],
];
/** One question in each of a court's four service boxes, seen from above and to scale. */
export function Room() {
  return (
    <div className="lay split lay-room">
      <div className="words">
        <h2 {...reveal(0, 'say')}>The courts came with questions.</h2>
        <p {...reveal(1, 'lede')}>Where they should go, who checks them, who has to live beside them, and what it costs to keep playing.</p>
      </div>
      <div {...reveal(2, 'pic court')}>
        <div className="court-plan" aria-hidden="true">
          <svg viewBox="-0.3 -1.3 44.6 22.6"><rect className="court-floor" {...PLAN.floor} /><rect className="court-kitchen" {...PLAN.kitchen} /><path className="floor-line" d={PLAN.lines} /><path className="floor-net" d={PLAN.net} /></svg>
          {SIDES.map(([name], i) => <b key={name} className="r" style={{ ...vars({ '--d': 3 + i }), width: `${BOX.width * 100}%`, height: `${BOX.height * 100}%`, [i % 2 ? 'right' : 'left']: 0, [i < 2 ? 'top' : 'bottom']: 0 }}>{name}</b>)}
        </div>
        <ul>{SIDES.map(([name, what], i) => <li key={name} {...reveal(3 + i)}><b>{name}</b><p>{what}</p></li>)}</ul>
      </div>
    </div>
  );
}

export const CourtsMore = () => (
  <>
    <p>The count is from <Cite id="CRT-01">Pickleballer.ph</Cite>, updated 23 November: {total} courts at 69 venues. We could place {courts.venues} of the venues in the city, and {courts.with_count} of those say how many courts they have. Five were placed by their printed address, because their map pin was wrong.</p>
    <p>Another directory lists <Cite id="SPT-06">{num('SPT-06')} courts at {num('SPT-05')} venues</Cite>. The two are not added together. Neither shows how fast the number grew.</p>
    <p>One club said it had taken <Cite id="CRT-04">more than {fmt(num('CRT-04'))} bookings</Cite> between April and mid-June. The first Cebu City Pickleball Open had <Cite id="SPT-02">{num('SPT-02')} players entered</Cite>, from the city and elsewhere.</p>
  </>
);
export const RoomMore = () => (
  <>
    <p>The <Cite id="CRT-05">inspection resolution</Cite> was taken up on 15 September. The <Cite id="CRT-06">South Road study</Cite> began in June; in August an office said it had <Cite id="SKA-02">no objection</Cite> to courts at the old Sinulog grandstand, with permits and plans still required.</p>
    <p>In <Cite id="PLA-04">Mabolo</Cite>, parishioners worried the court would disturb the quiet of the church. No decision had been reported by 21 December.</p>
    <p>The paddles are <Cite id="CRT-08">one person&rsquo;s spending</Cite>, not an average.</p>
  </>
);
