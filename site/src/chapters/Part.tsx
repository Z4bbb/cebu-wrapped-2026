import { capital, inPart, inWords, PARTS } from '../story/chapters';
import { reveal } from './kit';

/** The first screen of a section: what its stories share, how many there are, and when. The city lies under it, at rest. */
export function PartOpener({ part }: { part: number }) {
  const { title, intro } = PARTS[part];
  const own = inPart(part);
  return (
    <div className="lay lay-part">
      <div className="words">
        <h2 {...reveal(0, 'when-date')}>{title}</h2>
        <p {...reveal(1, 'when-line')}>{intro}</p>
      </div>
      <div {...reveal(2, 'part-list')}><p>{capital(inWords(own.length))} stories</p><ul>{own.map((s) => <li key={s.n}>{s.when}</li>)}</ul></div>
    </div>
  );
}
