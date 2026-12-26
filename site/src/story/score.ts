/**
 * When things happen in a scene. Each block carries its place in the order (`reveal(n)`, as `--d`); this gives it a moment, as `--t`, and every
 * drawing inside a block starts from the block's own `--t`. The map, which belongs to no block, starts from `--map-t`.
 * Read by hand, a scene is there at once, in one quick run. Played, the headline comes first, then the telling and the drawing side by side, each block
 * waiting until the one before it has been mostly read.
 */
const UNREAD = 'svg, select, button, .sr-only, [aria-hidden="true"]';
/** The words a reader reads: not the buttons, the menus, the labels in a drawing, or what is there twice for a screen reader. */
const words = (e: Element) => {
  const all = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  let n = 0;
  while (all.nextNode()) if (!all.currentNode.parentElement!.closest(UNREAD)) n += (all.currentNode.textContent!.match(/[^\s]*[\p{L}\p{N}][^\s]*/gu) ?? []).length;
  return n;
};
/** Seconds: to settle on a new screen, for each word (about 220 a minute), and the shortest and longest a scene stays. A scene that needs longer has too many words. */
const PACE = { settle: 1.2, word: 0.275, clue: 6, least: 7, most: 18 };
const clamp = (low: number, n: number, high: number) => Math.min(high, Math.max(low, n));
/** The first words wait until the last scene's have gone, and until the new colour has reached where they stand. */
const LEAD = { plain: 0.24, sweep: 0.5, quiet: 0.42 };

/** Sets the moments and returns how long the scene should stay when the story plays itself, in milliseconds. `act` is how long its drawing needs, in seconds; a scene that `asks` is a clue, and brings its choices sooner; `lead` holds the first words back until its drawing has begun. */
export function setScore(story: HTMLElement, { playing, quiet, act = 3, asks, lead: wait, sweep }: { /** A new colour is coming across the screen: the first words wait until it has reached them. */ sweep?: boolean; playing: boolean; quiet?: boolean; act?: number; asks?: boolean; lead?: number }): number {
  const scene = story.querySelector<HTMLElement>('.scene-now');
  if (!scene) return 6000;
  const blocks = [...scene.querySelectorAll<HTMLElement>('.r')];
  const order = (b: HTMLElement) => Number(b.style.getPropertyValue('--d'));
  const drawn = (b: HTMLElement) => Boolean(b.closest('.pic'));
  const lead = playing && wait ? wait : quiet ? LEAD.quiet : sweep ? LEAD.sweep : LEAD.plain;
  const least = Math.min(...blocks.map(order));
  /** Puts blocks one after another from a moment, and returns when the last has been read. A block that is already on keeps its moment, or it would play again. */
  const lay = (some: HTMLElement[], from: number, [short, long]: [number, number]) => {
    let t = from;
    for (const d of [...new Set(some.map(order))].sort((x, y) => x - y)) {
      const mine = some.filter((b) => order(b) === d);
      for (const b of mine) if (!b.style.getPropertyValue('--t')) b.style.setProperty('--t', `${t.toFixed(2)}s`);
      t += playing ? clamp(short, mine.reduce((n, b) => n + words(b), 0) * 0.2, long) : quiet ? 0.2 : 0.09;
    }
    return t;
  };
  // the headline first; then the telling and the drawing go on side by side, so the picture is never late
  const opening = lay(blocks.filter((b) => order(b) === least), lead, [0.5, 1]);
  // however many parts the telling has, the last begins within two seconds of the first: nobody waits for words
  const telling = blocks.filter((b) => order(b) > least && !drawn(b));
  const gap = Math.min(asks ? 0.9 : 1, 1.8 / Math.max(1, new Set(telling.map(order)).size - 1));
  const told = lay(telling, opening, [Math.min(0.4, gap), gap]);
  const shown = lay(blocks.filter((b) => order(b) > least && drawn(b)), opening, [1, 1.6]);
  const t = Math.max(told, shown);
  const map = playing ? Math.min(opening, 1) : 0.3;
  const drawing = opening;
  // the title above and the source below change with the scene, not ahead of it
  story.style.setProperty('--in', `${quiet ? LEAD.quiet : sweep ? LEAD.sweep : LEAD.plain}s`);
  story.style.setProperty('--map-t', `${map.toFixed(2)}s`);
  story.style.setProperty('--pace', playing ? '1.25' : '1');
  const reading = PACE.settle + words(scene) * PACE.word;
  if (asks) return Math.max(PACE.clue, reading) * 1000;
  return clamp(PACE.least, Math.max(reading, t + 1.5, drawing + act + 2), PACE.most) * 1000;
}
