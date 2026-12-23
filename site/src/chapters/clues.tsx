import type { ReactNode } from 'react';
import { Hall } from './Arena';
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
  <svg {...reveal(1, 'pic clue-jeep')} viewBox="0 0 66 32" aria-hidden="true">
    <JeepneyShape />
  </svg>
);

/** School armchairs, with the writing arm on the right. Nobody in them. */
const Chairs = () => (
  <svg {...reveal(1, 'pic clue-chairs')} viewBox="0 0 640 420" aria-hidden="true">
    {many(6, (i) => (
      <path key={i} transform={`translate(${20 + (i % 3) * 215} ${20 + Math.floor(i / 3) * 215})`}
        d="M8,164V8H86V96M8,52H86M8,96H116M102,98V164M86,64H160" />
    ))}
  </svg>
);

const Court = () => (
  <svg {...reveal(1, 'pic clue-court')} viewBox="50 8 900 862" aria-hidden="true">
    <path className="court-floor" d={COURT.floor} /><path className="court-kitchen" d={COURT.kitchen} /><path className="court-line" d={COURT.lines} /><path className="court-net" d={COURT.net} /><path className="court-mesh" d={COURT.mesh} /><path className="court-tape" d={COURT.tape} /><path className="court-tape" d={COURT.posts} />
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
  walk: Slot, turns: Slot, sinulog: Flags, accounts: Missing, haze: Chairs, courts: Court, sheet: Answers,
  pride: () => <><Parade width={1200} rows={4} className="for-wide" flag={false} /><Parade width={560} rows={9} className="for-narrow" flag={false} /></>,
  arena: () => <Hall lit={false} />,
};
export const clueFor = (scene: string) => PICTURES[scene];
