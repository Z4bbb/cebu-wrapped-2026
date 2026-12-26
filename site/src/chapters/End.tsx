import { useMemo } from 'react';
import { yearPoster } from '../components/posterDraw';
import { SharePoster } from '../components/SharePoster';
import { BINALIW_CHAPTER, HOW_MANY, STORIES } from '../story/chapters';
import { useStory } from '../story/context';
import { play } from '../story/sound';
import { reveal } from './kit';

const NOTE: Partial<Record<string, string>> = { forgot: 'you’d forgotten', new: 'news to you' };
/** The year as a row of dates. No score: the reader lights the ones they were there for, or heard about, or could not miss. */
export function Recall() {
  const { memory, remember, page } = useStory();
  const lit = STORIES.filter((s) => memory(s.n) === 'yes').map((s) => s.n);
  const poster = useMemo(() => yearPoster(lit, import.meta.env.VITE_SITE_URL ?? ''), [lit.join()]);
  return (
    <div className="lay split lay-recall">
      <div className="words">
        <h2 {...reveal(0, 'say')}>{lit.length ? 'Your 2026' : `The year, in ${HOW_MANY} stories`}</h2>
        {!page && <p {...reveal(1, 'lede')}>{lit.length ? 'Yours are lit. Did any others come back?' : 'Light the ones you remember.'}</p>}
      </div>
      <ol {...reveal(2, 'pic dates')} data-hold="">
        {STORIES.map((s) => (
          <li key={s.n} className={s.place === 1 && s.n > 1 ? 'gap' : undefined}>
            {s.n === BINALIW_CHAPTER || page
              ? <p><span>{s.when}</span> {s.title}</p>
              : <button type="button" aria-pressed={memory(s.n) === 'yes'} onClick={() => { remember(s.n, memory(s.n) === 'yes' ? '' : 'yes'); play('lamp'); }}><i /><span>{s.when}</span> <span>{s.title}{NOTE[memory(s.n)] && <small>{NOTE[memory(s.n)]}</small>}</span></button>}
          </li>
        ))}
      </ol>
      {!page && <div {...reveal(3, 'share')} data-hold=""><p className="turn">Cebu was there for all of them.</p><SharePoster spec={poster} /></div>}
    </div>
  );
}
