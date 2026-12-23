import { namedOn } from '../chapters/Lights';
import { walkers } from '../chapters/Walk';
import { BOUNDARY_CREDIT } from '../components/cityShape';
import { MetricList } from '../components/sources';
import { CityFigure, DOT, type Mode } from '../story/CityLayer';
import { CHAPTERS, SCENES } from '../story/scenes';
import { lastScene } from '../story/Story';

const DRAWN: Mode[] = ['cover', 'binaliw', 'dawn', 'courts', 'power'];
const LAST = CHAPTERS.length - 1;

/** The whole story as one plain page: same scenes, same figures, notes and sources open, nothing hidden or moving. */
export function Report() {
  const scenes = SCENES.filter((s) => !s.opener);
  return (
    <main className="report">
      <p className="report-nav"><a href={`#/${lastScene.id}`}>← Back to the story</a> · <a href="#/other">What else happened</a> · <a href="#/sources">Sources and methods</a></p>
      {scenes.map((s, i) => {
        const { title, clue, when } = CHAPTERS[s.chapter];
        return (
          <section key={s.id} id={s.id} className={`tone-${s.tone}`}>
            {s.chapter > 0 && s.part === undefined && (s.chapter !== scenes[i - 1].chapter || scenes[i - 1].part !== undefined) && (
              <header className="report-chapter">
                <h2>{s.chapter < LAST && <span>{s.chapter}. </span>}{title}</h2>
                {when && <p>{when}{clue && <>. {clue.line}</>}</p>}
              </header>
            )}
            <s.Body />
            {DRAWN.includes(s.map) && <CityFigure mode={s.map} walkers={Math.round(walkers / DOT)} dark={namedOn('')} />}
            {s.More && <div className="notes"><s.More /></div>}
            {s.from && (
              <details className="report-sources">
                <summary>{s.from}. Sources and limits</summary>
                <MetricList ids={s.sources} />
              </details>
            )}
          </section>
        );
      })}
      <p className="report-nav credit">{BOUNDARY_CREDIT} Told from public records and news reports, not from a survey.</p>
    </main>
  );
}
