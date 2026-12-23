import { CHAPTERS } from '../story/chapters';
import { useStory, type Memory } from '../story/context';
import { play } from '../story/sound';
import { clueFor } from './clues';
import { reveal } from './kit';

const ANSWERS: [Memory, string][] = [['yes', 'I remember'], ['forgot', 'I’d forgotten'], ['new', 'News to me']];

/** A date, one detail, and the answer's own picture with the answer left out. The title waits for the next scene. */
export function Opener({ chapter, scene }: { chapter: number; scene: string }) {
  const { memory, remember, next } = useStory();
  const { date, line } = CHAPTERS[chapter].clue!;
  const Clue = clueFor(scene);
  const say = (value: Memory) => {
    remember(chapter, value);
    if (value === 'yes' && scene !== 'haze') play('lamp');
    // long enough to see the button answer
    if (document.documentElement.classList.contains('motion')) setTimeout(next, 220); else next();
  };
  return (
    <div className={`lay lay-when clue-${scene}`}>
      <div className="words">
        <h2 {...reveal(0, 'when-date')}>{date.replace(/^(\d+) /, '$1\u00a0')}</h2>
        <p {...reveal(1, 'when-line')}>{line}</p>
      </div>
      <Clue />
      <div {...reveal(2, 'choices thirds')} data-hold="" role="group" aria-label="Do you remember this?">
        {ANSWERS.map(([value, label]) => <button type="button" key={value} aria-pressed={memory(chapter) === value} onClick={() => say(value)}>{label}</button>)}
      </div>
    </div>
  );
}
