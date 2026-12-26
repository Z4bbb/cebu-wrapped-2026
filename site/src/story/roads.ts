import { useEffect, useState } from 'react';
import { project, type Box } from '../components/cityShape';

export interface Streets { corner: number[]; unit: number; main: number[][]; small: number[][]; around: number[][] }
let fetched: Promise<Streets> | undefined;
/** The city's real streets, from OpenStreetMap. Fetched after the words are up: every scene reads without them. */
export const streets = () => (fetched ??= import('../../../data/publication/streets.json').then(({ default: d }) => d as Streets).catch((e) => { fetched = undefined; throw e; }));

/** One street as points in map units. */
export const pointsOf = ({ corner, unit }: Streets, s: number[]) => {
  let [x, y] = s;
  const out = [project([corner[0] + x * unit, corner[1] + y * unit])];
  for (let i = 2; i < s.length; i += 2) { x += s[i]; y += s[i + 1]; out.push(project([corner[0] + x * unit, corner[1] + y * unit])); }
  return out;
};
const path = (d: Streets, list: number[][], inside?: Box) => list.map((s) => pointsOf(d, s))
  .filter((p) => !inside || p.some(([x, y]) => x > inside[0] && x < inside[2] && y > inside[1] && y < inside[3]))
  .map((p) => 'M' + p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')).join('');

const made = new Map<string, string>();
/** The main streets as one drawn line, and with `near` the small ones inside that box too. Empty until they have come. */
export function useRoads(on: boolean, near?: Box) {
  const [d, setD] = useState<Streets>();
  useEffect(() => {
    if (!on || d) return;
    let here = true;
    streets().then((got) => here && setD(got)).catch(() => { /* the map is there without its streets */ });
    return () => { here = false; };
  }, [on, d]);
  const drawn = (key: string, make: () => string) => { if (!made.has(key)) made.set(key, make()); return made.get(key)!; };
  if (!on || !d) return undefined;
  return { main: drawn('main', () => path(d, d.main)), small: near && drawn(near.join(), () => path(d, d.small, near)) };
}
