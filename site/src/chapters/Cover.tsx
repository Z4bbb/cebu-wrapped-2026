import { capital, HOW_MANY } from '../story/chapters';
import { useStory } from '../story/context';
import { Giant, reveal } from './kit';

/** The story starts by itself: the city draws its outline, its barangays light up, and then the question is asked. */
export function Cover() {
  const { page } = useStory();
  return (
    <div className="lay split lay-cover">
      <div className="words">
        <p className="brand">Cebu Wrapped 2026 {!page && <span>About 6½ minutes</span>}</p>
        <h1 {...reveal(0)}>How much of <Giant>2026</Giant> do you remember?</h1>
        <p {...reveal(1, 'lede')}>{capital(HOW_MANY)} stories from Cebu City. Some you were there for.</p>
        {page && <p className="aside">Told from public records and news reports.</p>}
      </div>
      <div className="map-slot" data-slot="" />
    </div>
  );
}
