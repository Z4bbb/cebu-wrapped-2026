import { num, top } from '../data';
import { claim } from './costModel';
import { Cite, Giant, Link, reveal, vars } from './kit';

const { first, schools } = top;
const tied = first.filter((f) => f.tied).length;
claim(first.length === num('TOP-01') && tied === 5, 'fifteen first places, five of them shared');
claim(new Set(first.map((f) => f.exam.split(',')[0])).size === num('TOP-02') && num('TOP-02') === 11, 'the first places cover eleven professions');
claim(schools.reduce((a, s) => a + s.people, 0) === num('TOP-03'), 'the school counts add up');
const who = (name: string) => { const f = first.find((x) => x.name.endsWith(name)); if (!f) throw new Error(`${name} is not on the list`); return f; };

/** One medal for every first place, over the month its exam results came out. The names are in the list behind the scene. */
const MONTHS = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
const medals = first.map((f, i) => ({ f, x: MONTHS.indexOf(f.month), y: first.slice(0, i).filter((g) => g.month === f.month).length }));
claim(medals.every((m) => m.x >= 0), 'every first place has its month');
const TALL = Math.max(...medals.map((m) => m.y)) + 1;

export function Sheet() {
  return (
    <div className="lay split lay-sheet">
      <div className="words">
        <h2 {...reveal(0, 'say')}>Cebu schools had the country&rsquo;s first placer at least <Giant>{String(num('TOP-01'))}</Giant> times.</h2>
        <p {...reveal(1, 'lede')}>Across eleven professions, from teachers to plumbers.</p>
        <p {...reveal(2, 'aside')}>Each medal is one person, by exam month. Five tied for first with others. A minimum: we could not read every list.</p>
      </div>
      <svg {...reveal(1, 'pic medals')} viewBox={`0 0 ${MONTHS.length * 60} ${TALL * 58 + 40}`} role="img" aria-label={`${first.length} first places by month: ${MONTHS.map((m, x) => [m, medals.filter((d) => d.x === x).length] as const).filter(([, n]) => n).map(([m, n]) => `${m} ${n}`).join(', ')}`}>
        {medals.map(({ f, x, y }, i) => <g key={f.name} className="medal" style={vars({ '--i': i / first.length })}><circle cx={x * 60 + 30} cy={TALL * 58 - 27 - y * 58} r="26" /><text x={x * 60 + 30} y={TALL * 58 - 17 - y * 58}>1</text></g>)}
        {MONTHS.map((m, x) => <text key={m} className={medals.some((d) => d.x === x) ? 'month' : 'month none'} x={x * 60 + 30} y={TALL * 58 + 30}>{m}</text>)}
      </svg>
    </div>
  );
}

const [vistal, minoza, ardiente] = ['Vistal', 'Miñoza', 'Ardiente'].map(who);
const QUESTIONS = 3000;
/** Every question a dot, a hundred to a stroke. */
const Questions = ({ across, className }: { across: number; className: string }) => (
  <svg {...reveal(1, `pic questions ${className}`)} preserveAspectRatio="xMinYMin" viewBox={`0 0 ${across * 10} ${(QUESTIONS / across) * 10}`} role="img" aria-label={`${QUESTIONS.toLocaleString('en-US')} dots`}>
    {Array.from({ length: QUESTIONS / 100 }, (_, k) => <path key={k} style={vars({ '--i': k / 30 })} d={Array.from({ length: 100 }, (_, i) => { const n = k * 100 + i; return `M${(n % across) * 10 + 5},${Math.floor(n / across) * 10 + 5}h0`; }).join('')} />)}
  </svg>
);
export function People() {
  return (
    <div className="lay wide lay-people">
      <div className="words">
        <h2 {...reveal(0, 'say')}>One of them did about <Giant>{QUESTIONS.toLocaleString('en-US')}</Giant> practice questions in one day.</h2>
        <p {...reveal(1, 'lede')}>Rohan Ardiente, first in the {ardiente.exam.toLowerCase()} exam. Each dot is one question.</p>
      </div>
      <Questions across={120} className="for-wide" /><Questions across={50} className="for-narrow" />
    </div>
  );
}

export const SheetMore = () => (
  <>
    <p>We counted national first places in this year&rsquo;s professional licensure exams that a school or news report credits to a school in Cebu. {num('TOP-05')} are from schools or campuses in Cebu City; one is from Mandaue, three from Danao and Dumanjug, and one from a University of Cebu campus the report does not name. It is a minimum: we could not read every list.</p>
    <ul>{first.map((f) => <li key={f.name}><Link url={f.url}>{f.name}</Link>, {f.exam.toLowerCase()}, {f.month}. {f.school}, {f.place}.{f.rating ? ` ${f.rating.toFixed(2)}%.` : ''}{f.tied ? ' Tied.' : ''}</li>)}</ul>
  </>
);
export const PeopleMore = () => (
  <>
    <p>Ardiente <Link url={ardiente.url}>told the story in a published interview</Link>, and had built up to 2,000 or more questions a day before that one.</p>
    <p>Two others had stories of their own. Junry Vistal <Link url={vistal.url}>missed a national top ten by two questions</Link> in 2019, and this year came first in another exam, for mechanical engineers. Jude Bernard Miñoza, first among civil engineers, <Link url={minoza.url}>lost books, IDs and supplies to a fire</Link> in college.</p>
    <p>At least {num('TOP-03')} people from Cebu schools made a national top ten this year. They are people schools and reports placed in a top ten, each counted once. Teachers make up most of them. Their lists are long because of ties: hundreds of names shared the ten places nationwide. One radio station counted <Cite id="TOP-04">{num('TOP-04')} teachers from Cebu</Cite> in September alone; we use only names we could tie to a school.</p>
    <ul>{schools.map((s) => <li key={s.school}>{s.school}: {s.people}. {s.how}.</li>)}</ul>
  </>
);
