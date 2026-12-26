import { capital, HOW_MANY } from '../story/chapters';
import { useStory } from '../story/context';
import { reveal, vars } from './kit';

/** The story starts by itself: the city's outline is drawn, the question is asked, and its streets light up. */
export function Cover() {
  const { page } = useStory();
  return (
    <div className="lay split lay-cover">
      <div className="words">
        <p className="brand">Cebu Wrapped 2026</p>
        <h1 {...reveal(0)}>How much of <span className="giant" style={vars({ '--len': 4 })}><b aria-hidden="true">{[...'2026'].map((n, i) => <i key={i} style={vars({ '--i': i })}>{n}</i>)}</b><span className="sr-only">2026</span></span> do you remember?</h1>
        <p {...reveal(1, 'lede')}>{capital(HOW_MANY)} stories from Cebu City. Some you were there for.</p>
        {page && <p className="aside">Told from public records and news reports.</p>}
      </div>
      <div className="map-slot" data-slot="" />
    </div>
  );
}
