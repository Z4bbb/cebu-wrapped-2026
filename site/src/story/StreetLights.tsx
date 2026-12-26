import { useEffect, useRef, useState } from 'react';
import { project } from '../components/cityShape';
import { sceneTime } from './clock';
import { pointsOf, streets } from './roads';

/** One straight piece of a street, in map units, with how far it is from Fuente Osmeña, where the January walk began. */
interface Piece { line: [number, number, number, number]; far: number; main: boolean }
interface Drawn { lit: Piece[]; around: Piece[] }

const FUENTE = project([123.89342, 10.309]);
let drawn: Promise<Drawn> | undefined;
const load = () => (drawn ??= streets().then((d) => {
  const pieces = (list: number[][], isMain: boolean) => list.flatMap((street) => {
    const at = pointsOf(d, street);
    return at.slice(1).map((to, i): Piece => ({ line: [...at[i], ...to], far: Math.hypot((at[i][0] + to[0]) / 2 - FUENTE[0], (at[i][1] + to[1]) / 2 - FUENTE[1]), main: isMain }));
  });
  return { lit: [...pieces(d.main, true), ...pieces(d.small, false)].sort((a, b) => a.far - b.far), around: pieces(d.around, true) };
}));

/** When the first street lights, and how long until the last one has, in milliseconds. */
const [FIRST, LONG] = [1300, 3600];

/** The cover's city at night: its real streets, dark at first, and then lit from Fuente Osmeña outward. Every street lights; it says nothing about any of them. */
export function StreetLights({ x, y, s, still, leaving }: { x: number; y: number; s: number; still: boolean; leaving: boolean }) {
  const dark = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  const [city, setCity] = useState<Drawn>();
  useEffect(() => {
    let here = true;
    load().then((d) => here && setCity(d)).catch(() => { drawn = undefined; /* the city is there without its streets */ });
    return () => { here = false; };
  }, []);
  useEffect(() => {
    const [under, over] = [dark.current, light.current];
    if (!city || !under || !over || leaving) return;
    const { width, height } = under.parentElement!.getBoundingClientRect();
    const dense = Math.min(2, devicePixelRatio || 1);
    const colours = getComputedStyle(under);
    const pens = [under, over].map((c) => {
      c.width = Math.round(width * dense); c.height = Math.round(height * dense);
      const pen = c.getContext('2d')!;
      pen.setTransform(dense * s, 0, 0, dense * s, dense * x, dense * y);
      pen.lineCap = 'round';
      return pen;
    });
    const put = (pen: CanvasRenderingContext2D, some: Piece[], colour: string, wide: number, alpha = 1) => {
      if (!some.length) return;
      pen.beginPath();
      for (const { line: [a, b, c, d] } of some) { pen.moveTo(a, b); pen.lineTo(c, d); }
      pen.strokeStyle = colour; pen.lineWidth = (wide * Math.min(1, Math.max(0.5, s * 1.9))) / s; pen.globalAlpha = alpha; pen.stroke();
    };
    const [unlit, lamp] = [colours.getPropertyValue('--unlit').trim(), colours.getPropertyValue('--lamp').trim()];
    const [main, small] = [city.lit.filter((p) => p.main), city.lit.filter((p) => !p.main)];
    put(pens[0], city.around, unlit, 1.1); put(pens[0], main, unlit, 1.2); put(pens[0], small, unlit, 0.6);
    // only what has just lit is added: nothing already there is drawn again
    const furthest = city.lit[city.lit.length - 1].far;
    let done = 0;
    let frame = 0;
    const step = () => {
      const t = still ? 1 : Math.min(1, Math.max(0, (sceneTime() - FIRST) / LONG));
      const reach = furthest * t ** 1.6;
      let to = done;
      while (to < city.lit.length && city.lit[to].far <= reach) to++;
      const some = t > 0 ? city.lit.slice(done, to) : [];
      done += some.length;
      put(pens[1], some.filter((p) => !p.main), lamp, 0.8, 0.62);
      put(pens[1], some.filter((p) => p.main), lamp, 1.9);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [city, x, y, s, still, leaving]);
  return <div className={`streets ${leaving ? 'leaves' : ''}`} aria-hidden="true"><canvas ref={dark} /><canvas ref={light} /></div>;
}
