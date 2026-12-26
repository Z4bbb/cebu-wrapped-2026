import { capital, inPart, inWords, PARTS } from '../story/chapters';
import { reveal } from './kit';

/** The first screen of a section: what its stories share, and how many there are. The city lies under it, at rest. */
export function PartOpener({ part }: { part: number }) {
  const { title, intro } = PARTS[part];
  const own = inPart(part);
  return (
    <div className="lay lay-part">
      <div className="words">
        <h2 {...reveal(0, 'when-date')}>{title}</h2>
        <p {...reveal(1, 'when-line')}>{intro}</p>
        <p {...reveal(2, 'part-count')}>{capital(inWords(own.length))} stories.</p>
      </div>
    </div>
  );
}
