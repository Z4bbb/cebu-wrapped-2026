import { capital, HOW_MANY } from '../story/chapters';
import { useStory } from '../story/context';
import { Giant, PLAY, reveal } from './kit';

export function Cover() {
  const { page, play } = useStory();
  return (
    <div className="lay split lay-cover">
      <div className="words">
        <p className="brand">Cebu Wrapped 2026</p>
        <h1>How much of <Giant>2026</Giant> do you remember?</h1>
        <p {...reveal(0, 'lede')}>{capital(HOW_MANY)} stories from Cebu. Some you were there for.</p>
        {page
          ? <p className="aside">Told from public records and news reports.</p>
          : <p {...reveal(1, 'cover-play')} data-hold=""><button type="button" className="button solid" aria-label="Play the story" onClick={play}><svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PLAY} /></svg>Play</button></p>}
      </div>
      <div className="map-slot" data-slot="" />
    </div>
  );
}
