import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { metric } from '../data';
import { useStory } from '../story/context';
import { now as storyNow, isHeld, sceneTime } from '../story/clock';
import { play, type Sound } from '../story/sound';

export const vars = (v: Record<string, string | number>) => v as CSSProperties;
/** Staggered entrance: `{...reveal(2)}` arrives third. */
export const reveal = (order: number, extra = '') => ({ className: `r ${extra}`.trim(), style: { '--d': order } as CSSProperties });
/** Large words that come up from behind an edge, one after another. */
export const Rise = ({ children }: { children: string }) => children.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className="rise-word"><span style={vars({ '--i': i })}>{w}</span></span></Fragment>);
/** The play mark, a filled triangle with soft corners. */
export const PLAY = 'M8 6.2v11.6a.8.8 0 0 0 1.2.7l9.3-5.8a.8.8 0 0 0 0-1.4L9.2 5.5A.8.8 0 0 0 8 6.2Z';
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/**
 * The one number a scene is about, as wide as its column. It counts up on arrival when `from` is given; the page and screen readers
 * always have the final figure.
 */
export function Giant({ children, from, steady }: { children: string; from?: number; /** Counts evenly, in time with marks landing beside it. */ steady?: boolean }) {
  const at = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = at.current;
    if (from === undefined || !el || !document.documentElement.classList.contains('motion') || el.closest('.scene-old, .report')) return;
    const to = Number(children.replace(/\D/g, ''));
    const mark = children.match(/^\D*/)![0];
    let frame = 0;
    // it starts with its own block, or, counting something on the map, with the map
    let start = 0;
    let long = 0;
    const step = () => {
      const now = storyNow();
      if (!long) {
        const style = getComputedStyle(el);
        start = now + 1000 * (parseFloat(style.getPropertyValue(steady ? '--map-t' : '--t')) || 0.3);
        long = (steady ? 1600 : 1100) * (Number(style.getPropertyValue('--pace')) || 1);
      }
      const t = Math.min(1, Math.max(0, (now - start) / long));
      el.textContent = t < 1 ? mark + fmt(from + (to - from) * (steady ? t : 1 - (1 - t) ** 4)) : children;
      if (t < 1) frame = requestAnimationFrame(step);
    };
    el.textContent = mark + fmt(from);
    frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); el.textContent = children; };
  }, [children, from, steady]);
  return <span className="giant" style={vars({ '--len': children.length })}><b ref={at} aria-hidden="true">{children}</b><span className="sr-only">{children}</span></span>;
}

/**
 * While the story plays itself, a scene with several things to show goes through them: `show(1)` after `first` seconds, then one more every
 * `every`. The reader's own choice stops it for good; call the function it returns.
 */
export function useActs(show: (k: number) => void, count: number, first: number, every: number, on = true) {
  const { playing } = useStory();
  const mine = useRef(false);
  const at = useRef(-1);
  useEffect(() => {
    if (!playing || !on || mine.current) return;
    const tick = setInterval(() => {
      const k = Math.min(count - 1, Math.max(0, Math.floor((sceneTime() / 1000 - first) / every) + 1));
      if (isHeld() || mine.current || k <= at.current) return;
      at.current = k;
      show(k);
    }, 150);
    return () => clearInterval(tick);
  }, [playing, on]);
  return () => { mine.current = true; };
}

/** Splits a crowd into waves that appear one after another. A few dozen moving groups stay smooth on a slow phone; hundreds do not. */
export const waves = <T,>(all: T[], n = 16): T[][] => Array.from({ length: n }, (_, k) => all.slice(Math.round((k * all.length) / n), Math.round(((k + 1) * all.length) / n)));

/** The buttons go when a guess is made. Moving to the answer's heading keeps a keyboard's place and has a screen reader say it. */
function read(section: Element | null) {
  const heading = section?.querySelector('h2');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

/** How long a guess is left open while the story plays itself, in seconds. */
export const GUESS_TIME = 10;
/** A question the reader may answer before a scene shows its figure. Going on without answering shows it too, and so do ten seconds of play. */
export function Choices({ scene, options, sound = 'settle' }: { scene: string; options: [string, ReactNode][]; sound?: Sound }) {
  const { setAnswer } = useStory();
  return (
    <div className="choices" data-hold="">
      {options.map(([id, label]) => <button type="button" key={id} onClick={(e) => { const at = e.currentTarget.closest('section'); setAnswer(scene, id); play(sound); setTimeout(() => read(at)); }}>{label}</button>)}
    </div>
  );
}

export const Cite = ({ id, children }: { id: string; children: ReactNode }) => <a href={metric(id).url} target="_blank" rel="noreferrer">{children}</a>;
export const Link = ({ url, children }: { url: string; children: ReactNode }) => <a href={url} target="_blank" rel="noreferrer">{children}</a>;
