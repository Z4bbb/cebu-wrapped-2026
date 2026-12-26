import type { ReactNode } from 'react';
import { Hall } from './Arena';
import { Stop } from './art';
import { COURT } from './court';
import { reveal, vars } from './kit';
import { JeepneyShape } from './March';
import { Parade } from './Pride';

/**
 * What a memory question shows: the picture of its own answer, before it is filled in. The street has no walkers yet, the hall no crowd,
 * the city no dark barangays. Where the answer has no picture of its own, one plain object from the story. No scenery.
 */
const many = <T,>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));

const Slot = () => <div className="map-slot" data-slot="" />;

/** Pennants hung across the street, from one side of the picture to the other. */
const Lines = ({ n, rows, className }: { n: number; rows: number; className: string }) => (
  <svg {...reveal(1, `pic clue-flags ${className}`)} viewBox={`0 0 ${n * 100} ${rows * 190 + 30}`} aria-hidden="true">
    {many(rows, (r) => {
      const at = (i: number) => [i * 100, 30 + r * 190 + 260 * (i / n) * (1 - i / n)];
      return (
        <g key={r}>
          <path className="string" d={'M' + many(n + 1, (i) => at(i).join(',')).join('L')} />
          {many(n, (i) => { const [a, b] = [at(i), at(i + 1)]; return <path key={i} className={`flag f${(i + r) % 4}`} style={vars({ '--i': (i + r * n) / (rows * n) })} d={`M${a[0] + 9},${a[1]}L${b[0] - 9},${b[1]}L${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 118}Z`} />; })}
        </g>
      );
    })}
  </svg>
);
const Flags = () => <><Lines n={16} rows={2} className="for-wide" /><Lines n={9} rows={3} className="for-narrow" /></>;

/** The place of a jeepney that is not there. The same jeepney is counted in the next scene. */
const Missing = () => (
  <Stop><JeepneyShape /></Stop>
);

/** A school armchair from the front, nobody in it. Drawn as the jeepney is: one flat shape in the colour of what is missing. */
const Chair = () => (
  <svg {...reveal(1, 'pic clue-chair')} viewBox="0 0 250 250" aria-hidden="true">
    <path d="M58,8H162q8,0 8,8V34q0,6-6,6V134H150V112H70V134H56V40q-6,0-6-6V16q0-8 8-8ZM70,40V98H82V40ZM94,40V98H106V40ZM118,40V98H130V40ZM142,40V98H150V40Z" fillRule="evenodd" />
    <path d="M52,140H168l14,26q2,6-4,6H42q-6,0-4-6Z" /><path d="M44,178H58V244H44ZM162,178H176V244H162ZM66,178H76V226H66ZM144,178H154V226H144ZM58,204H162V214H58Z" />
    <path d="M176,112H188V166H182L176,156Z" /><path d="M150,82H222q7,0 9,7l5,15q2,8-6,8H164q-6,0-8-6l-10-17q-2-7 4-7Z" />
    <path className="kerb" d="M20,247H224" />
  </svg>
);

const Court = () => (
  <svg {...reveal(1, 'pic clue-court')} viewBox="50 8 900 862" aria-hidden="true">
    <path className="court-floor" d={COURT.floor} /><path className="court-kitchen" d={COURT.kitchen} /><path className="court-line" d={COURT.lines} /><path className="court-net" d={COURT.net} /><path className="court-mesh" d={COURT.mesh} /><path className="court-tape" d={COURT.tape} /><path className="court-tape" d={COURT.posts} />
    <g className="rally"><ellipse className="ball-shade" cx="0" cy="0" rx="17" ry="6" /><circle className="ball" cx="0" cy="-15" r="15" /></g>
  </svg>
);

/** An answer sheet with one circle in every row filled in. */
const Answers = () => (
  <svg {...reveal(1, 'pic clue-answers')} viewBox="0 0 660 560" aria-hidden="true">
    {many(30, (i) => { const [c, r] = [Math.floor(i / 10), i % 10]; const mark = (i * 7 + c) % 4; return (
      <g key={i} transform={`translate(${c * 230} ${28 + r * 56})`}>
        <text x="30" y="8" textAnchor="end">{i + 1}</text>
        {many(4, (k) => <circle key={k} className={k === mark ? 'filled' : undefined} style={k === mark ? vars({ '--i': i / 30 }) : undefined} cx={62 + k * 38} cy="0" r="14" />)}
      </g>
    ); })}
  </svg>
);

const PICTURES: Record<string, () => ReactNode> = {
  walk: Slot, turns: Slot, sinulog: Flags, accounts: Missing, haze: Chair, courts: Court, sheet: Answers,
  pride: () => <><Parade width={1200} rows={4} className="for-wide" flag={false} /><Parade width={560} rows={9} className="for-narrow" flag={false} /></>,
  arena: () => <Hall lit={false} />,
};
export const clueFor = (scene: string) => PICTURES[scene];
