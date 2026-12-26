import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { namedOn } from '../chapters/Lights';
import { walkers } from '../chapters/Walk';
import { BOUNDARY_CREDIT } from '../components/cityShape';
import { MetricList } from '../components/sources';
import { Backdrop } from './Backdrop';
import { CityLayer, DOT } from './CityLayer';
import { beginScene, hold, isHeld, sceneTime } from './clock';
import { setScore } from './score';
import { GUESS_TIME, PLAY } from '../chapters/kit';
import { StoryContext, type Memory, type StoryState } from './context';
import { capital, HOW_MANY, inPart, PARTS, STORIES } from './chapters';
import { CHAPTERS, SCENES, type SceneDef } from './scenes';
import { hush, play, setSound, soundOn } from './sound';

const indexOf = (hash: string) => Math.max(0, SCENES.findIndex((s) => s.id === hash.replace(/^#\/?/, '')));
/** The scene the reader last saw, so that the page view and sources can lead back to it. */
export const lastScene = { id: 'cover' };
/** The reader's choices, kept while they visit the page view or the sources, and in this tab if the page is loaded again. */
const kept = { answers: {} as Record<string, string>, memories: {} as Record<number, Memory>, read: new Set<number>(), byHand: false };
const STORE = 'cebu-wrapped-2026';
try {
  const was = JSON.parse(sessionStorage.getItem(STORE) ?? '{}');
  Object.assign(kept, { answers: was.answers ?? {}, memories: was.memories ?? {}, read: new Set<number>(was.read ?? []), byHand: Boolean(was.byHand) });
} catch { /* no storage here, or it is switched off: they last as long as the page */ }
const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify({ ...kept, read: [...kept.read] })); } catch { /* the same */ } };
const CONTROL = 'a, button, select, input, label, summary, dialog, [data-hold]';
const LAST = CHAPTERS.length - 1;
const LAST_SCENE = SCENES.length - 1;
/** The reader's answer, carried over to the story it was about. */
const SAID: Partial<Record<string, string>> = { yes: 'You remembered this one.', forgot: 'You’d forgotten this one.', new: 'This one was news to you.' };
/** How long the last scene stays in the page while the next one covers it: as long as the new colour takes to arrive, in styles.css (.enter-sweep, .enter-fade). */
const LEAVING = { plain: 780, quiet: 1130 };
/** Whether the next scene's colour comes across the screen, or only fades in. */
const sweeps = (from: SceneDef | undefined, to: SceneDef) => Boolean(from && !from.quiet && !to.quiet && from.tone !== to.tone);
/** Playing, as the story starts: the pages turn themselves. By hand: the reader turns them. Paused: held where it stood, until it is played again or a page is turned. */
type Mode = 'idle' | 'playing' | 'paused';
/** A press this long is a hold, not a tap. */
const HOLD = 280;
/** The share of a scene's own stretch of the line that its question takes; the answer has the rest. */
const ASKING = 1 / 3;

export function Story() {
  const [index, setIndex] = useState(() => indexOf(location.hash));
  const [came, setCame] = useState({ from: '', step: 1 });
  const [answers, setAnswers] = useState(kept.answers);
  const [memories, setMemories] = useState(kept.memories);
  useEffect(() => { Object.assign(kept, { answers, memories }); save(); }, [answers, memories]);
  const [sound, setSoundState] = useState(soundOn);
  const [still, setStill] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const stage = useRef<HTMLDivElement>(null);
  const info = useRef<HTMLDialogElement>(null);
  const contents = useRef<HTMLDialogElement>(null);

  const scene = SCENES[index];
  const last = index === SCENES.length - 1;

  const frame = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>(still || kept.byHand ? 'idle' : 'playing');
  const playingNow = useRef(false);
  playingNow.current = mode === 'playing';
  const togglePlay = useCallback(() => {
    hold('reader', mode === 'playing');
    setMode(mode === 'playing' ? 'paused' : 'playing');
  }, [mode]);
  /** A page turned by hand while paused lets go of the clock, and does not start the story again. */
  const letGo = () => { hold('reader', false); setMode((m) => (m === 'paused' ? 'idle' : m)); };

  /** `jump` is a move made from the contents or the line at the top: the browser's own Back button returns from it. */
  const goTo = useCallback((next: number, step: number, jump = false) => {
    const target = SCENES[Math.max(0, Math.min(SCENES.length - 1, next))];
    const to = SCENES.indexOf(target);
    if (to === index) return;
    letGo();
    const here = SCENES[index];
    setCame({ from: here.id, step });
    setIndex(to);
    if (jump) history.pushState(null, '', `#/${target.id}`); else history.replaceState(null, '', `#/${target.id}`);
    // told again from the start, its questions are open again
    if (index === LAST_SCENE && to === 0) { setAnswers({}); if (!still) setMode('playing'); }
    if (target.silent) hush();
    else if (step > 0 && target.sound && !target.quiz) play(target.sound);
    else hush();
  }, [index, still]);

  const go = useCallback((step: number) => {
    // on a screen too short for the scene, next first shows the rest of it
    const box = stage.current;
    if (step > 0 && box && box.scrollHeight - box.clientHeight - box.scrollTop > 24) {
      box.scrollBy({ top: box.clientHeight * 0.85, behavior: still ? 'auto' : 'smooth' });
      return 'scrolled';
    }
    // going on without guessing shows the answer first
    const asking = SCENES[index];
    if (step > 0 && asking.quiz && !answers[asking.id]) {
      letGo();
      setAnswers((a) => ({ ...a, [asking.id]: 'none' }));
      if (asking.sound) play(asking.sound);
      return;
    }
    goTo(index + step, step);
  }, [answers, goTo, index, still]);

  useEffect(() => { lastScene.id = scene.id; if (index && !scene.opener && scene.part === undefined) kept.read.add(scene.chapter); save(); stage.current?.scrollTo(0, 0); document.title = index ? `${scene.opener || scene.part !== undefined ? scene.label : CHAPTERS[scene.chapter].title} · Cebu Wrapped 2026` : 'Cebu Wrapped 2026'; }, [scene, index]);

  useEffect(() => {
    const root = document.documentElement;
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const system = () => setStill(query.matches);
    query.addEventListener('change', system);
    root.classList.add('story-open');
    return () => { query.removeEventListener('change', system); root.classList.remove('story-open', 'motion'); };
  }, []);
  useEffect(() => {
    if (!came.from) return;
    const gone = setTimeout(() => setCame((c) => ({ ...c, from: '' })), scene.quiet || SCENES.find((s) => s.id === came.from)?.quiet ? LEAVING.quiet : LEAVING.plain);
    return () => clearTimeout(gone);
  }, [came]);
  // the browser's own bars take the colour of the scene
  useEffect(() => {
    const bg = getComputedStyle(document.querySelector('.story')!).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  }, [scene.tone]);
  // the first scene must already know, or its entrance would start and be cut off
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('motion', !still);

  useEffect(() => {
    const typed = () => { letGo(); setMode('idle'); setCame({ from: '', step: 1 }); setIndex(indexOf(location.hash)); };
    window.addEventListener('hashchange', typed);
    return () => window.removeEventListener('hashchange', typed);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const on = e.target as HTMLElement;
      if (on instanceof HTMLSelectElement) return;
      const box = stage.current;
      const tall = box && box.scrollHeight > box.clientHeight + 4;
      const step = e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === 'ArrowDown' && !tall) ? 1
        : e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === 'ArrowUp' && !tall) ? -1 : 0;
      if (e.key === ' ' && !on.closest('button, a')) { e.preventDefault(); if (!last) togglePlay(); }
      else if (step) { e.preventDefault(); go(step); }
      else if (e.key === 'Home') goTo(0, -1);
      else if (e.key === 'End') goTo(SCENES.length - 1, 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [go, goTo, last, togglePlay]);

  // one push of a wheel or trackpad is one scene, however long its tail of momentum
  const wheel = useRef({ busy: false, last: 0, sum: 0 });
  useEffect(() => {
    const roll = (e: WheelEvent) => {
      const w = wheel.current;
      const box = stage.current;
      // a pause is measured by when the wheel turned, so a slow paint is not mistaken for one
      if (e.timeStamp - w.last > 180) { w.busy = false; w.sum = 0; }
      w.last = e.timeStamp;
      if (document.querySelector('dialog[open]') || e.ctrlKey || !box || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const room = e.deltaY > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop;
      if (room > 4) return;
      w.sum += e.deltaY;
      if (w.busy || Math.abs(w.sum) < 40) return;
      w.busy = true;
      go(Math.sign(w.sum));
    };
    window.addEventListener('wheel', roll, { passive: true });
    return () => window.removeEventListener('wheel', roll);
  }, [go]);

  // a scene begins: its blocks get their moments before the first paint
  const answered = Boolean(scene.quiz && answers[scene.id]);
  const asked = Boolean(scene.quiz) && !answered;
  const due = useRef(6000);
  /** How far this scene's stretch of the line has filled, the moment it was last moved, and the scene it belongs to. */
  const line = useRef({ run: 0, at: 0, scene: '' });
  useLayoutEffect(() => {
    const root = frame.current;
    if (!root) return;
    beginScene();
    const told = setScore(root, { playing: playingNow.current, quiet: scene.quiet, act: scene.act, asks: Boolean(scene.opener), lead: scene.lead, sweep: sweeps(SCENES.find((s) => s.id === came.from), scene) });
    due.current = asked ? GUESS_TIME * 1000 : scene.stay ? scene.stay * 1000 : told;
    // a new scene starts its own stretch from nothing, before it is painted; an answer carries on from where its question stopped
    line.current = { run: line.current.scene === scene.id ? line.current.run : 0, at: 0, scene: scene.id };
    root.querySelector<HTMLElement>('.progress')?.style.setProperty('--run', String(line.current.run));
  }, [scene, answered]);

  // playing: the page turns when the scene has had its time. A guess is left open for ten seconds, and then the answer is shown
  useEffect(() => {
    if (mode !== 'playing') return;
    // taken up in the middle of a scene: what is left of it, and never less than a breath. A guess first met by hand has its ten seconds from here
    if (!asked) due.current = Math.max(due.current, sceneTime() + 2500);
    else if (wasMode.current === 'idle') due.current = sceneTime() + GUESS_TIME * 1000;
    line.current.at = sceneTime();
    const bar = frame.current?.querySelector<HTMLElement>('.progress');
    let shown = false;
    const tick = setInterval(() => {
      if (isHeld()) return;
      // the line only ever moves on: each tick it covers its share of what is left, even when the scene is given more time
      const time = sceneTime();
      const l = line.current;
      const goal = asked ? ASKING : 1;
      l.run += Math.max(0, goal - l.run) * Math.min(1, Math.max(0, time - l.at) / Math.max(1, due.current - l.at));
      l.at = time;
      bar?.style.setProperty('--run', l.run.toFixed(4));
      // a screen too small for the whole scene: past the middle, it moves down to the rest
      const box = stage.current;
      if (box && !shown && !asked && sceneTime() > due.current * 0.55) { shown = true; if (box.scrollHeight - box.clientHeight - box.scrollTop > 4) box.scrollTo({ top: box.scrollHeight, behavior: document.documentElement.classList.contains('motion') ? 'smooth' : 'auto' }); }
      if (document.activeElement instanceof HTMLSelectElement || sceneTime() < due.current) return;
      if (go(1) === 'scrolled') due.current += 5000;
    }, 100);
    // someone is choosing or looking something up: give them time
    const busy = (e: Event) => { if (!asked && (e.target as HTMLElement).closest?.('[data-hold]')) due.current = Math.max(due.current, sceneTime() + 7000); };
    window.addEventListener('pointerdown', busy);
    window.addEventListener('keydown', busy);
    return () => { clearInterval(tick); window.removeEventListener('pointerdown', busy); window.removeEventListener('keydown', busy); };
  }, [mode, asked, scene, go]);
  // a phone left to play must not go dark. The browser lets go of the lock whenever the tab is hidden, so it is asked for again
  useEffect(() => {
    if (mode !== 'playing' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    const keep = async () => {
      if (document.hidden) return;
      try { const got = await navigator.wakeLock.request('screen'); if (over) got.release(); else lock = got; } catch { /* refused, as on a low battery: the story plays on */ }
    };
    keep();
    document.addEventListener('visibilitychange', keep);
    return () => { over = true; document.removeEventListener('visibilitychange', keep); lock?.release(); };
  }, [mode]);
  const wasMode = useRef<Mode>(mode);
  useEffect(() => { wasMode.current = mode; if (!last) { kept.byHand = mode !== 'playing'; save(); } }, [mode, last]);
  useEffect(() => { if (last) setMode('idle'); }, [last]);
  useEffect(() => {
    const away = () => hold('away', document.hidden);
    away();
    document.addEventListener('visibilitychange', away);
    return () => { document.removeEventListener('visibilitychange', away); hold('away', false); hold('reader', false); hold('panel', false); };
  }, []);

  // pinched larger, the page is being looked at closely: the story waits, and a finger moves the view instead of turning the page
  const zoomed = useRef(false);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const look = () => { zoomed.current = view.scale > 1.05; hold('zoom', zoomed.current); frame.current?.toggleAttribute('data-zoomed', zoomed.current); };
    view.addEventListener('resize', look);
    return () => { view.removeEventListener('resize', look); hold('zoom', false); };
  }, []);

  // press and hold: the story stands still for as long as the finger stays down
  const pressed = useRef({ timer: 0, held: false });
  useEffect(() => {
    const up = () => { clearTimeout(pressed.current.timer); hold('finger', false); };
    const away = () => { up(); pressed.current.held = false; };
    for (const e of ['pointerup', 'pointercancel']) window.addEventListener(e, up);
    window.addEventListener('blur', away);
    return () => { up(); for (const e of ['pointerup', 'pointercancel']) window.removeEventListener(e, up); window.removeEventListener('blur', away); };
  }, []);
  const holdable = (e: { target: EventTarget }) => { const on = e.target as HTMLElement; return !on.closest(CONTROL) || Boolean(on.closest('.steps .turn')); };

  // tap a side, or swipe: the words go with the finger, and either carry on out of the way or come back
  const down = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  /** How far the words have been dragged, or nothing when they are not. */
  const dragged = useRef<number | null>(null);
  const drag = (to: number | null) => {
    dragged.current = to;
    frame.current?.toggleAttribute('data-drag', to !== null);
    frame.current?.style.setProperty('--drag', `${to ?? 0}px`);
  };
  /** Lets go of the words where they are. If no page is turned they glide back. */
  const drop = (turn?: () => void) => {
    const at = dragged.current;
    if (at === null) return;
    drag(null);
    const words = frame.current?.querySelector('.scene-now');
    frame.current?.style.setProperty('--left', `${at}px`);
    turn?.();
    requestAnimationFrame(() => {
      if (!still && words?.isConnected && words.classList.contains('scene-now')) words.animate([{ translate: `${at}px` }, { translate: '0px' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
    setTimeout(() => frame.current?.style.setProperty('--left', '0px'), 450);
  };
  const press = (e: PointerEvent) => {
    // a second finger is a pinch, not a turn of the page
    if (!e.isPrimary || zoomed.current) { down.current = null; clearTimeout(pressed.current.timer); pressed.current.held = false; swiped.current = !e.isPrimary; drop(); return; }
    down.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
    clearTimeout(pressed.current.timer);
    pressed.current.held = false;
    if (e.button === 0 && holdable(e)) pressed.current.timer = window.setTimeout(() => { pressed.current.held = true; hold('finger', true); }, HOLD);
  };
  /** The click that ends a hold or a swipe turns no page. */
  const spent = (e: MouseEvent) => {
    if (!pressed.current.held && !swiped.current) return;
    pressed.current.held = false;
    swiped.current = false;
    e.stopPropagation();
    e.preventDefault();
  };
  const release = (e: PointerEvent) => {
    const from = down.current;
    down.current = null;
    if (!from || e.pointerType === 'mouse' || (e.target as HTMLElement).closest('dialog, select')) { drop(); return; }
    const dx = e.clientX - from.x;
    const turns = Math.abs(dx) > 45 && Math.abs(dx) > 1.4 * Math.abs(e.clientY - from.y);
    if (turns || dragged.current !== null) swiped.current = true;
    const turn = () => { go(dx < 0 ? 1 : -1); };
    if (dragged.current !== null) drop(turns ? turn : undefined); else if (turns) turn();
  };
  const tap = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest(CONTROL) || getSelection()?.toString() || zoomed.current) return;
    go(e.clientX < innerWidth * 0.3 ? -1 : 1);
  };
  const aim = (e: PointerEvent) => {
    const from = down.current;
    if (from && !pressed.current.held && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 12) clearTimeout(pressed.current.timer);
    if (from && e.pointerType !== 'mouse' && e.isPrimary && !(e.target as HTMLElement).closest('dialog, select')) {
      const [dx, dy] = [e.clientX - from.x, Math.abs(e.clientY - from.y)];
      if (dragged.current === null && Math.abs(dx) > 10 && Math.abs(dx) > 1.4 * dy) hold('finger', true);
      // at either end of the story there is nowhere to go, and the words say so by holding back
      if (dragged.current !== null || (Math.abs(dx) > 10 && Math.abs(dx) > 1.4 * dy)) drag(Math.round((dx > 0 && index === 0) || (dx < 0 && last) ? dx * 0.2 : dx));
    }
    if (e.pointerType === 'mouse') e.currentTarget.setAttribute('data-side', (e.target as HTMLElement).closest(CONTROL) ? '' : e.clientX < innerWidth * 0.3 ? 'back' : 'next');
  };

  const shared: StoryState = useMemo(() => ({
    page: false,
    answer: (id) => answers[id] ?? '', setAnswer: (id, value) => setAnswers((a) => ({ ...a, [id]: value })),
    memory: (n) => memories[n] ?? '', remember: (n, value) => setMemories((m) => ({ ...m, [n]: value })),
    next: () => goTo(index + 1, 1),
    visit: (n) => goTo(SCENES.findIndex((s) => s.chapter === n), -1),
    playing: mode === 'playing',
  }), [answers, memories, goTo, index, mode]);
  const chapter = CHAPTERS[scene.chapter];
  const dark = useMemo(() => namedOn(answers.turns ?? ''), [answers.turns]);
  const telling = index > 0 && !scene.opener && scene.part === undefined;
  const inChapter = SCENES.filter((s) => s.chapter === scene.chapter && !s.opener && s.part === undefined);
  const story = STORIES.find((s) => s.n === scene.chapter);
  const segment = (n: number) => {
    const c = CHAPTERS[n];
    const own = SCENES.filter((s) => s.chapter === n);
    const place = own.indexOf(scene);
    // one meaning, however the reader moves: what has been gone through is full, and the scene on now fills as it plays
    const fill = n < scene.chapter || last ? 1 : n > scene.chapter ? 0 : `calc((${place} + var(--run, 0)) / ${own.length})`;
    const name = n === LAST ? 'the ending' : c.clue && n > scene.chapter ? `story ${n}, ${c.clue.date}` : `story ${n}, ${c.title}`;
    return (
      <button type="button" key={n} aria-current={n === scene.chapter ? 'step' : undefined} aria-label={`Go to ${name}`}
        onClick={() => goTo(SCENES.indexOf(own[0]), n > scene.chapter ? 1 : -1, true)}>
        <i><b style={{ scale: `${fill} 1` }} /></i>
      </button>
    );
  };
  /** After a mouse or finger, the button lets go of the keyboard, so that Space goes back to meaning play and pause. Reached with Tab, it keeps it. */
  const unfocus = (e: MouseEvent<HTMLElement>) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); };
  const openPanel = (d: HTMLDialogElement | null) => { hold('panel', true); d?.showModal(); };
  const { More } = scene;
  // the scene being left keeps its place, and its colour, until the new one has arrived
  const leaving = still ? undefined : SCENES.find((s) => s.id === came.from && s !== scene);
  const layers = leaving ? [leaving, scene] : [scene];
  const enter = !leaving ? '' : sweeps(leaving, scene) ? 'enter-sweep' : 'enter-fade';
  const leap = (i: number) => { contents.current?.close(); goTo(i, i > index ? 1 : -1, true); };
  const switchSound = () => { setSound(!sound); setSoundState(!sound); };

  return (
    <StoryContext value={shared}>
      <div ref={frame} className={`story ${mode} tone-${scene.tone} ${scene.quiet ? 'quiet' : ''} step-${came.step > 0 ? 'on' : 'back'}`}
        onPointerDown={press} onPointerUp={release} onPointerCancel={() => { down.current = null; drop(); }} onPointerMove={aim} onClickCapture={spent} onClick={tap} onContextMenu={(e) => { if (pressed.current.held) e.preventDefault(); }}>
        {layers.map((s) => <div key={s.id} className={`field tone-${s.tone} ${s === scene ? `field-new ${enter}` : 'field-old'}`} />)}
        <Backdrop scene={scene.id} from={leaving?.id} />
        <CityLayer mode={scene.map} still={still} leaving={leaving?.id === 'cover'} scene={scene.id} asking={scene.opener} open={Boolean(answers[scene.id])} dark={dark} mine={answers['turns-mine']} walkers={Math.round(walkers / DOT)} />
        <Backdrop scene={scene.id} from={leaving?.id} over />

        <header className="bar">
          <nav className="progress" aria-label="Sections and stories">
            {PARTS.map((p, k) => (
              <div key={p.title} role="group" aria-label={p.title} className={story?.part === k ? 'here' : undefined} style={{ '--n': inPart(k).length } as CSSProperties}>
                <div>{inPart(k).map((s) => segment(s.n))}</div>
                <span aria-hidden="true">{p.title}{story?.part === k && scene.part === undefined && story.of > 1 && <em key={story.n}> {story.place} of {story.of}</em>}</span>
              </div>
            ))}
            <div className={scene.chapter === LAST ? 'here' : undefined} style={{ '--n': 1 } as CSSProperties}><div>{segment(LAST)}</div><span aria-hidden="true">The end</span></div>
          </nav>
          <div className="bar-row">
            <p className="where">
              {/* on a wide screen a section of one story already carries its name, on the line above */}
              <b key={telling && !last ? chapter.title : 'edition'} className={telling && story && PARTS[story.part].title === chapter.title ? 'twice' : undefined}>{telling && !last ? chapter.title : index > 0 && 'Cebu Wrapped 2026'}</b>
              {telling && <span key={`when ${chapter.title}`}>{chapter.when}{inChapter.length > 1 && <em key={scene.id}> {inChapter.indexOf(scene) + 1} of {inChapter.length}</em>}</span>}
            </p>
            <div className="tools">
              {!last && <button type="button" className="tool-play" aria-label={mode === 'playing' ? 'Pause' : 'Play the story'} title={mode === 'playing' ? 'Pause' : 'Play the story'} onClick={(e) => { unfocus(e); togglePlay(); }}><Icon name={mode === 'playing' ? 'pause' : 'play'} /></button>}
              <button type="button" onClick={() => openPanel(info.current)} aria-label="Sources and limits for this scene" title="Sources and limits"><Icon name="info" /></button>
              <button type="button" onClick={() => openPanel(contents.current)} aria-label="Contents and settings" title="Contents and settings"><Icon name="menu" /></button>
            </div>
          </div>
        </header>

        <main className="stage" ref={stage} onScroll={(e) => e.currentTarget.parentElement?.style.setProperty('--scroll', `${-e.currentTarget.scrollTop}px`)}>
          {layers.map((s) => s === scene
            ? <section className="scene scene-now" key={s.id} id={s.id} aria-label={s.opener ? `Do you remember ${s.label}?` : s.part !== undefined ? `Section: ${s.label}` : s.label}>{SAID[memories[s.chapter] ?? ''] && SCENES[index - 1]?.opener && <p className="answered">{SAID[memories[s.chapter]]}</p>}<s.Body /></section>
            : <section className={`scene scene-old tone-${s.tone}`} key={s.id} aria-hidden="true" inert><s.Body /></section>)}
        </main>

        <footer className="foot">
          <p className="from" key={scene.id}>{scene.opener && mode === 'playing' ? 'Answer, or just let it play.' : last ? <a className="button more" href="#/other">What else happened</a> : scene.from}</p>
          <div className="steps" onClick={unfocus}>
            {/* seen only when reached with the keyboard; a screen reader always has them. Each lies on the side of the screen that does the same thing */}
            {index > 0 && <button type="button" className="turn turn-back" onClick={() => go(-1)} aria-label="Back"><Icon name="back" /></button>}
            {!last && <button type="button" className="turn turn-on" onClick={() => go(1)} aria-label="Next"><Icon name="next" /></button>}
            {last && <button type="button" className="step-again" onClick={() => goTo(0, -1)}><span>Start over</span><Icon name="again" /></button>}
          </div>
        </footer>
        <p className="sr-only" aria-live="polite">Scene {index + 1} of {SCENES.length}: {scene.label}{asked && mode === 'playing' ? `. The answer comes in ${GUESS_TIME} seconds. Pause to take longer.` : ''}</p>

        <dialog ref={info} onClose={() => hold('panel', false)} className="sheet" aria-label="Sources and limits" onClick={(e) => e.target === info.current && info.current?.close()}>
          <div className="sheet-body">
            <div className="sheet-head"><h2>{index === 0 ? 'About Cebu Wrapped' : 'Behind this scene'}</h2><Close /></div>
            {index === 0 && <p>{capital(HOW_MANY)} stories from Cebu in 2026, told from public records and news reports, not from a survey. Most happened in Cebu City; a scene says so when a figure covers a wider area. Figures run to 23 December, or to the last month published.</p>}
            {index > 0 && !scene.sources.length && <p>{scene.part !== undefined ? 'This opens a section. Its stories are grouped by what they have in common, not because one led to another. Each has its own sources.' : scene.opener ? 'The next scene gives the story and its sources. Whether you remembered is kept in this tab until you close it. Nothing is sent to us.' : 'Your answers are kept in this tab until you close it. Nothing is sent to us.'}</p>}
            {More && <div className="notes"><More /></div>}
            {scene.sources.length > 0 && <MetricList ids={scene.sources} />}
            <p className="credit">{BOUNDARY_CREDIT} <a href="#/sources">All sources and methods</a></p>
          </div>
        </dialog>
        <dialog ref={contents} onClose={() => hold('panel', false)} className="sheet" aria-label="Contents and settings" onClick={(e) => e.target === contents.current && contents.current?.close()}>
          <div className="sheet-body">
            <div className="sheet-head"><h2>Contents</h2><Close /></div>
            <div className="settings">
              <label><input type="checkbox" checked={sound} onChange={switchSound} /> Sound</label>
              <label><input type="checkbox" checked={!still} onChange={() => setStill(!still)} /> Motion</label>
            </div>
            {[...PARTS.map((p, k) => ({ title: p.title, own: inPart(k).map((x) => x.n), k })), { title: 'The end', own: [LAST], k: -1 }].map((g) => (
              <section className="contents" key={g.title}>
                {(g.k < 0 || g.own.length > 1) && <h3>{g.k >= 0 ? <button type="button" aria-current={scene.part === g.k ? 'step' : undefined} onClick={() => leap(SCENES.findIndex((s) => s.chapter === g.own[0]))}>{g.title}</button> : g.title}</h3>}
                <ol>
                  {g.own.map((n) => (
                    <li key={n}>
                      <p><b>{CHAPTERS[n].title}</b> <em>{CHAPTERS[n].when}</em>{kept.read.has(n) && <small>Read</small>}</p>
                      <div>{SCENES.map((s, i) => s.chapter === n && !s.opener && s.part === undefined && (
                        <button type="button" key={s.id} aria-current={i === index ? 'step' : undefined} onClick={() => leap(i)}>{s.label}</button>
                      ))}</div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            <p><button type="button" className="button" onClick={() => { setAnswers({}); leap(0); }}>Start again</button></p>
            <p className="ways"><a className="button" href="#/other">Other things that happened</a> <a className="button" href="#/report">Read it as one page</a> <a className="button" href="#/sources">Sources and methods</a></p>
            <p className="credit">The story plays by itself. Tap or click the right side to go on and the left side to go back, or use a swipe, the arrow keys or the wheel. Hold to pause, or press Space or the pause button to stop it.</p>
          </div>
        </dialog>
      </div>
    </StoryContext>
  );
}

const Close = () => <form method="dialog"><button className="close" aria-label="Close">✕</button></form>;

const PATHS = {
  play: PLAY,
  pause: 'M9 6.5v11M15 6.5v11',
  info: 'M12 11v6M12 7v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  menu: 'M4 7h16M4 12h16M4 17h10',
  next: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  again: 'M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4',
};
const Icon = ({ name }: { name: keyof typeof PATHS }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>;
