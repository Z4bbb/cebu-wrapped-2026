import { num, top } from '../data';
import { claim } from './costModel';
import { Cite, Giant, Link, reveal, vars } from './kit';

const { first, schools } = top;
const tied = first.filter((f) => f.tied).length;
claim(first.length === num('TOP-01') && tied === 5, 'fifteen first places, five of them shared');
claim(new Set(first.map((f) => f.exam.split(',')[0])).size === num('TOP-02') && num('TOP-02') === 11, 'the first places cover eleven professions');
claim(schools.reduce((a, s) => a + s.people, 0) === num('TOP-03'), 'the school counts add up');
const who = (name: string) => { const f = first.find((x) => x.name.endsWith(name)); if (!f) throw new Error(`${name} is not on the list`); return f; };

export function Sheet() {
  return (
    <div className="lay split lay-sheet">
      <div className="words">
        <h2 {...reveal(0, 'say')}>Cebu schools had the country&rsquo;s first placer at least <Giant>{String(num('TOP-01'))}</Giant> times.</h2>
        <p {...reveal(1, 'lede')}>Across eleven professions, from teachers to plumbers.</p>
      </div>
      <ol {...reveal(2, 'pic results')}>
        {first.map((f, i) => <li key={f.name} style={vars({ '--i': i })}><span>{i && f.month === first[i - 1].month ? <span className="sr-only">{f.month}</span> : f.month}</span><b>{f.name}{f.tied && <sup aria-label=", tied">*</sup>}</b><span>{f.exam}</span><em>{f.school}</em></li>)}
      </ol>
      <p {...reveal(3, 'aside')}>* Tied for first with others. Counted by school, not hometown. A minimum: we could not read every list.</p>
    </div>
  );
}

const STORIES = [
  { f: who('Vistal'), big: 'Two questions short', text: 'Junry Vistal missed a national top ten by that much in 2019. This year, in another exam: first.' },
  { f: who('Miñoza'), big: 'After the fire', text: 'Jude Bernard Miñoza lost books, IDs and supplies to a fire in college.' },
  { f: who('Ardiente'), big: '3,000 in a day', text: 'About how many practice questions Rohan Ardiente did on one day.' },
];
export function People() {
  return (
    <div className="lay wide lay-people">
      <h2 {...reveal(0, 'say')}>Three of those names.</h2>
      <ul className="pic three">
        {STORIES.map((s, i) => (
          <li key={s.big} {...reveal(1 + i)}><b>{s.big}</b><p>{s.text}</p><p className="aside">First, {s.f.exam.toLowerCase()} exam.</p></li>
        ))}
      </ul>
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
    <p>The three told their own stories in published interviews: <Link url={STORIES[0].f.url}>Vistal</Link>, <Link url={STORIES[1].f.url}>Miñoza</Link>, <Link url={STORIES[2].f.url}>Ardiente</Link>. Miñoza&rsquo;s family started over somewhere new after the fire. Ardiente had built up to 2,000 or more questions a day.</p>
    <p>At least {num('TOP-03')} people from Cebu schools made a national top ten this year. They are people schools and reports placed in a top ten, each counted once. Teachers make up most of them. Their lists are long because of ties: hundreds of names shared the ten places nationwide. One radio station counted <Cite id="TOP-04">{num('TOP-04')} teachers from Cebu</Cite> in September alone; we use only names we could tie to a school.</p>
    <ul>{schools.map((s) => <li key={s.school}>{s.school}: {s.people}. {s.how}.</li>)}</ul>
  </>
);
