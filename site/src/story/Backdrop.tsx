import type { CSSProperties } from 'react';

/**
 * The air of a scene: the light of the dawn walk, and the smoke. `under` lies behind the map, `over` between the map and the words.
 * Two scenes of one story share it, so it does not start again between them.
 */
const AIR: Record<string, 'sky' | 'smoke'> = { 'when-walk': 'sky', walk: 'sky', 'when-haze': 'smoke', haze: 'smoke', source: 'smoke' };

/** `from` is the scene being left: its air goes with it instead of vanishing. */
export function Backdrop({ scene, from, over }: { scene: string; from?: string; over?: boolean }) {
  const air = AIR[scene] ?? AIR[from ?? ''];
  if (!air || (air === 'smoke') !== Boolean(over)) return null;
  return (
    <div key={air} className={`air air-${air} at-${scene} ${AIR[scene] ? '' : 'leaves'}`} aria-hidden="true">
      {air === 'sky' ? <b /> : [0, 1, 2, 3].map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
    </div>
  );
}
