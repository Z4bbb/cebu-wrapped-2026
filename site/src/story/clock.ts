/**
 * The story's own time. Everything that moves or waits runs on it, so holding it stops the page mid-gesture: words arriving, a map in flight,
 * a number counting. Letting go carries on from the same instant. It is held by the reader, by an open panel, or by the tab being away,
 * and for as long as a finger or mouse button stays down.
 */
type Reason = 'reader' | 'panel' | 'away' | 'finger' | 'zoom';
const held = new Set<Reason>();
let gone = 0;
let since = performance.now();
let began = 0;
let frozen: Animation[] = [];

export const now = () => gone + (held.size ? 0 : performance.now() - since);
/** Milliseconds this scene has been on, not counting time held. */
export const sceneTime = () => now() - began;
export const beginScene = () => { began = now(); };

const inScene = (a: Animation) => {
  const on = (a.effect as KeyframeEffect | null)?.target;
  return a.playState === 'running' && Boolean(on?.closest('.story')) && !on!.closest('.bar, .foot, dialog');
};
export function hold(reason: Reason, on: boolean) {
  const was = held.size > 0;
  if (on && !was) gone = now();
  if (on) held.add(reason); else held.delete(reason);
  const is = held.size > 0;
  if (is === was) return;
  if (is) { frozen = document.getAnimations().filter(inScene); frozen.forEach((a) => a.pause()); return; }
  since = performance.now();
  // what left the page while it was held has nothing left to play
  frozen.forEach((a) => { if ((a.effect as KeyframeEffect | null)?.target?.isConnected) a.play(); });
  frozen = [];
}
export const isHeld = () => held.size > 0;
