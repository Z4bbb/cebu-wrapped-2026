import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { boxOf, boxOfBarangays, HEIGHT, pad, project, shapes, silhouette, WIDTH, type Box } from '../components/cityShape';
import { waves } from '../chapters/kit';
import { courts, places } from '../data';
import { useRoads } from './roads';
import { StreetLights } from './StreetLights';

export const BINALIW = shapes.find((s) => s.name === 'Binaliw')!.psgc;

const street = places.walk_line.lon_lat.map(project);
/** One dot is 1,000 people. Dots are strung along the street in order; their exact spots mean nothing. */
export const DOT = 1000;
function walkers(n: number) {
  let seed = 6000;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lengths = street.slice(1).map((p, i) => Math.hypot(p[0] - street[i][0], p[1] - street[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, i) => {
    let at = ((i + 0.5) / n) * total;
    let j = 0;
    while (j < lengths.length - 1 && at > lengths[j]) at -= lengths[j++];
    const [a, b] = [street[j], street[j + 1]];
    const t = at / lengths[j];
    const off = (random() + random() - 1) * 3.4;
    const nx = -(b[1] - a[1]) / lengths[j];
    const ny = (b[0] - a[0]) / lengths[j];
    return [a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off] as const;
  });
}

/** Listed courts, gathered at the middle of the barangay they are in. South Road is reclaimed land outside every barangay shape. */
const SOUTH_ROAD = project([123.881, 10.279]);
const SPOTS = courts.spots.filter((s) => s.courts > 0).map((s) => {
  if (!s.psgc) return { ...s, at: SOUTH_ROAD };
  const [x0, y0, x1, y1] = boxOfBarangays([s.psgc]);
  return { ...s, at: [(x0 + x1) / 2, (y0 + y1) / 2] as [number, number] };
});

export type Mode = 'ground' | 'cover' | 'power' | 'courts' | 'binaliw' | 'haze' | 'dawn' | 'off';
const FULL: Box = [0, 0, WIDTH, HEIGHT];
const VIEWS: Record<Mode, Box> = {
  ground: FULL, cover: FULL, power: FULL, haze: FULL, off: FULL,
  courts: pad(boxOf(SPOTS.map((s) => s.at)), 55),
  binaliw: pad(boxOfBarangays([BINALIW]), 260),
  dawn: pad(boxOf(street), 34),
};

const Shapes = ({ mode, dark, mine }: { mode: Mode; dark?: Set<string>; mine?: string }) => shapes.map((s, i) => (
  <path key={s.psgc} className={[mode === 'binaliw' && s.psgc === BINALIW && 'named', mode === 'power' && dark?.has(s.psgc) && 'dark', mode === 'power' && mine === s.psgc && 'mine'].filter(Boolean).join(' ') || undefined} d={s.d} pathLength={1} style={{ '--at': s.y / HEIGHT, '--k': ((i * 37) % shapes.length) / shapes.length } as CSSProperties} />
));

/** The city's main streets, laid over its barangays. Only a texture: what a scene says is never said by them. */
const WITH_ROADS: Mode[] = ['ground', 'power', 'courts', 'haze', 'dawn'];
const AROUND_WALK = pad(boxOf(street), 90);
function Roads({ mode, asking }: { mode: Mode; asking?: boolean }) {
  const roads = useRoads(WITH_ROADS.includes(mode), mode === 'dawn' ? AROUND_WALK : undefined);
  return roads && <g className={`roads ${asking ? 'asks' : ''}`} aria-hidden="true">{roads.small && <path className="small" d={roads.small} />}<path d={roads.main} /></g>;
}
/** The barangays without power, laid over the streets: their lights go out with them. Every barangay has its shade, so that from one day to the next each fades in or out, and none jumps. */
const Out = ({ dark, mine }: { dark: Set<string>; mine?: string }) => (
  <g className="out">{shapes.map((s) => <path key={s.psgc} className={`${dark.has(s.psgc) ? '' : 'on'} ${mine === s.psgc ? 'mine' : ''}`} d={s.d} style={{ '--i': s.y / HEIGHT } as CSSProperties} />)}</g>
);

/** One small court for every court on the list: its two halves from above, and the gap between them is the net. */
function Courts({ s, open }: { s: number; open: boolean }) {
  const [w, h] = [11 / s, 5.6 / s];
  const all = SPOTS.flatMap((spot) => {
    const across = Math.max(1, Math.round(Math.sqrt(spot.courts / 2)));
    const down = Math.ceil(spot.courts / across);
    return Array.from({ length: spot.courts }, (_, i) => {
      const x = spot.at[0] + ((i % across) - across / 2) * w * 1.16;
      const y = spot.at[1] + (Math.floor(i / across) - down / 2) * h * 1.3;
      const [half, r] = [w * 0.48, h * 0.24];
      const side = (from: number) => `M${from + r},${y}h${half - 2 * r}q${r},0 ${r},${r}v${h - 2 * r}q0,${r} ${-r},${r}h${2 * r - half}q${-r},0 ${-r},${-r}v${2 * r - h}q0,${-r} ${r},${-r}Z`;
      return side(x) + side(x + w - half);
    });
  });
  return (
    <g className={`courts ${open ? 'open' : ''}`}>
      {waves(all, 20).map((some, k) => <path key={k} style={{ '--i': k / 20 } as CSSProperties} d={some.join('')} />)}
      <circle className="ring" cx={SPOTS[0].at[0]} cy={SPOTS[0].at[1]} r={34 / s} />
      <text className="spot-name" x={SPOTS[0].at[0] + 26 / s} y={SPOTS[0].at[1] + 4 / s} fontSize={13 / s}>{SPOTS[0].place}, {SPOTS[0].courts}</text>
    </g>
  );
}

/** The year before's walkers are there almost at once, in the first two thirds of the dots; this year's others arrive as the number climbs. */
const arrive = (k: number) => Number((k < 2 / 3 ? k * 0.3 : 0.2 + (k - 2 / 3) * 2.4).toFixed(3));
/** The street from Fuente Osmena to the Basilica, with the people on it. `s` is the drawing scale, to keep type and dots at screen size. */
function Walk({ s, count, asking }: { s: number; count: number; asking?: boolean }) {
  const dots = useMemo(() => walkers(count), [count]);
  const [first, last] = [street[0], street[street.length - 1]];
  const size = 15 / s;
  return (
    <g className="walk">
      <path className="walk-line" pathLength={1} d={'M' + street.map((p) => p.map((v) => v.toFixed(2)).join(',')).join('L')} />
      {!asking && waves(dots, 24).map((some, k) => <g key={k} className="walkers-on" style={{ '--i': arrive(k / 24) } as CSSProperties}>{some.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6 / s} />)}</g>)}
      <circle className="stop" cx={first[0]} cy={first[1]} r={6 / s} />
      <circle className="stop" cx={last[0]} cy={last[1]} r={6 / s} />
      {!asking && <><text x={first[0] + 14 / s} y={first[1] - 6 / s} fontSize={size}>Fuente Osmeña</text>
      <text x={last[0] + 8 / s} y={last[1] + 26 / s} fontSize={size} textAnchor="end">Basilica del Santo Niño</text></>}
    </g>
  );
}

/** The one barangay marked on its map is named beside it, at the size of the other labels. */
function Named({ s }: { s: number }) {
  const [, y0, x1, y1] = boxOfBarangays([BINALIW]);
  return <text x={x1 + 10 / s} y={(y0 + y1) / 2 + 5 / s} fontSize={16 / s}>Binaliw</text>;
}

const LABEL: Partial<Record<Mode, string>> = {
  cover: 'Map of Cebu City drawn from its 80 barangays',
  courts: `Map of Cebu City with ${courts.courts} small pickleball courts, gathered by barangay. ${SPOTS[0].place} has the most listed, ${SPOTS[0].courts}.`,
  binaliw: 'Map of Cebu City with only Barangay Binaliw, in the north, marked',
  power: 'Map of Cebu City. The barangays named on the chosen day are dark, the others lit',
  haze: 'Map of Cebu City, faint behind haze',
  dawn: 'Map of Osmeña Boulevard, from Fuente Osmeña to the Basilica del Santo Niño',
};

interface CityProps { mode: Mode; walkers: number; /** The scene's question has been answered. */ open: boolean; /** Barangays named on the chosen brownout list, and the one the reader looked up. */ dark?: Set<string>; mine?: string }

/** The one map behind the whole story. It flies to wherever the current scene leaves an empty `[data-slot]`, and runs on under the words;
 * a scene with no slot has the whole city, larger than the screen. */
export function CityLayer({ mode, open, walkers: count, scene, asking, dark, mine, still, leaving }: CityProps & { scene: string; still: boolean; /** The cover has just been left. */ leaving?: boolean; /** The scene is a question: show the map without its answer. */ asking?: boolean }) {
  const [at, setAt] = useState({ x: 0, y: 0, s: 0.5, fly: false, from: 0 });
  // it flies between two places the reader can see, and simply appears when it was away: it must not cross the words
  const was = useRef<Mode>('off');
  useEffect(() => { was.current = mode; }, [mode]);
  useLayoutEffect(() => {
    const stage = document.querySelector('.story');
    const slot = document.querySelector<HTMLElement>('.scene-now [data-slot]');
    // leaving, the map fades where it stands
    if (!stage || mode === 'off') return;
    const place = () => {
      const area = (slot ?? stage).getBoundingClientRect();
      const from = stage.getBoundingClientRect();
      const [x0, y0, x1, y1] = VIEWS[mode];
      const wide = from.width > 960 || from.height <= 480;
      if (mode === 'cover') {
        const left = area.left - from.left;
        const top = area.top - from.top;
        if (wide) {
          // beside the words: the whole city, as tall as the room under the header, and every barangay lit
          const low = from.height * 0.97;
          const s = Math.min((low - top) / HEIGHT, area.width / WIDTH);
          setAt({ fly: was.current !== 'off', s, x: left + (area.width - WIDTH * s) / 2, y: (top + low - HEIGHT * s) / 2, from: -1 });
          return;
        }
        // on a phone it is larger than the screen, runs off its edges and under the words, and its lights begin below them
        const s = Math.max((from.width * 1.4) / WIDTH, (from.height * 0.8) / HEIGHT);
        const y = from.height * 1.02 - HEIGHT * s;
        setAt({ fly: was.current !== 'off', s, x: from.width * 0.4 - (WIDTH / 2) * s, y, from: (top + 45 - y) / (HEIGHT * s) });
        return;
      }
      const s = Math.min(area.width / (x1 - x0), area.height / (y1 - y0)) * (slot ? 1 : wide ? 1.45 : 1.7) || 0.5;
      const middle = area.left - from.left + area.width * (slot ? 0.5 : wide ? 0.74 : 0.62);
      setAt({ fly: was.current !== 'off', s, x: middle - ((x0 + x1) / 2) * s, y: area.top - from.top + area.height / 2 - ((y0 + y1) / 2) * s, from: 0 });
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(stage);
    if (slot) watch.observe(slot);
    return () => watch.disconnect();
  }, [mode, scene, open]);
  // where the cover's map stood: the streets fade there while the map flies on
  const cover = useRef(at);
  if (mode === 'cover') cover.current = at;
  return (
    <div className="frame">
    <svg className={`city city-${mode} ${at.fly ? 'flies' : ''}`} width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ '--s': at.s, '--from': at.from, transform: `translate(${at.x}px, ${at.y}px) scale(${at.s})` } as CSSProperties} role={LABEL[mode] && !asking ? 'img' : undefined} aria-label={asking ? undefined : LABEL[mode]} aria-hidden={LABEL[mode] && !asking ? undefined : true}>
      {mode === 'cover' && <path className="edge" d={silhouette} pathLength={1} />}
      <Shapes mode={mode} mine={asking ? undefined : mine} />
      <Roads mode={mode} asking={asking} />
      {mode === 'power' && dark && !asking && <Out dark={dark} mine={mine} />}
      {mode === 'courts' && <Courts s={at.s} open={open} />}
      {mode === 'dawn' && <Walk s={at.s} count={count} asking={asking} />}
      {mode === 'binaliw' && <Named s={at.s} />}
    </svg>
    {(mode === 'cover' || leaving) && cover.current.from !== 0 && <StreetLights x={cover.current.x} y={cover.current.y} s={cover.current.s} still={still} leaving={mode !== 'cover'} />}
    </div>
  );
}

/** The same map, standing still, for the page view. */
export function CityFigure({ mode, walkers: count, dark }: { mode: Mode; walkers: number; dark?: Set<string> }) {
  const [x0, y0, x1, y1] = VIEWS[mode];
  // the page column is about 690 wide, and a map on it at most 540 high
  const s = Math.min(690 / (x1 - x0), 540 / (y1 - y0));
  return (
    <svg className={`city city-${mode}`} style={{ '--s': s } as CSSProperties} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} role="img" aria-label={LABEL[mode]}>
      <Shapes mode={mode} dark={dark} />
      {mode === 'courts' && <Courts s={s} open />}
      {mode === 'dawn' && <Walk s={s} count={count} />}
      {mode === 'binaliw' && <Named s={s} />}
    </svg>
  );
}
