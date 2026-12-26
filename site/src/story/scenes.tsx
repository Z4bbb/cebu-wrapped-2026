import type { ReactNode } from 'react';
import { Arena, ArenaMore, Ceiling, CeilingMore } from '../chapters/Arena';
import { After, AfterMore, Binaliw, BinaliwMore } from '../chapters/Binaliw';
import { Courts, CourtsMore, Room, RoomMore } from '../chapters/Courts';
import { Cover } from '../chapters/Cover';
import { Recall } from '../chapters/End';
import { Haze, HazeMore, Source, SourceMore } from '../chapters/Haze';
import { Climb, ClimbMore, Hundred, HundredMore, Light, LightMore } from '../chapters/Home';
import { Kinds, KindsMore, Longer, LongerMore, Turns, TurnsMore } from '../chapters/Lights';
import { Accounts, AccountsMore, Fuel, FuelMore } from '../chapters/March';
import { Opener } from '../chapters/Opener';
import { PartOpener } from '../chapters/Part';
import { Pride, PrideMore } from '../chapters/Pride';
import { Sinulog, SinulogMore } from '../chapters/Sinulog';
import { People, PeopleMore, Sheet, SheetMore } from '../chapters/Top';
import { Walk, WalkMore } from '../chapters/Walk';
import { prices } from '../data';
import { CHAPTERS, inPart, PARTS, type Tone } from './chapters';
import type { Mode } from './CityLayer';
import type { Sound } from './sound';

export { CHAPTERS } from './chapters';

export interface SceneDef {
  id: string;
  chapter: number;
  /** Short name, for the contents list. */
  label: string;
  tone: Tone;
  map: Mode;
  Body: () => ReactNode;
  /** Longer notes: in the info panel, and printed in the page view. */
  More?: () => ReactNode;
  /** Metric ids behind the scene. The info panel and the sources page list them. */
  sources: string[];
  /** Who says so, and for when. Shown at the foot of the scene. */
  from: string;
  /** Scenes about deaths and smoke make no sound at all. */
  silent?: boolean;
  /** Slower, plainer movement. */
  quiet?: boolean;
  /** The scene asks a question before it shows its figure. */
  quiz?: boolean;
  /** The date clue that opens a chapter. Left out of the page view, which prints it as a heading. */
  opener?: boolean;
  /** The first screen of a section, and which one. */
  part?: number;
  sound?: Sound;
  /** Seconds the scene's drawing needs before the story may move on, when it plays itself. 3 unless given. */
  act?: number;
  /** Seconds the scene stays when it plays itself, instead of the time worked out from its words. */
  stay?: number;
  /** Seconds before its first words, when it plays itself. */
  lead?: number;
}

const both = (...n: string[]) => n.flatMap((id) => [`COL-${id}-CC`, `COL-${id}-PH`]);
const span = `${prices.first_month.slice(0, 3)} to ${prices.last_month.slice(0, 3)}, ${prices.year} against ${prices.base}`;
const RET = prices.items.map((i) => `RET-${i.id.toUpperCase()}`);

type Told = Omit<SceneDef, 'chapter' | 'tone'> & { tone?: Tone };
const told: Told[][] = [
  [{ id: 'cover', label: 'Start', map: 'cover', lead: 1.5, stay: 7, Body: Cover, sources: [], from: '' }],
  [{ id: 'walk', label: 'The walk', map: 'dawn', act: 5, Body: Walk, More: WalkMore, sources: ['FIE-01', 'FIE-02', 'FIE-05'], from: 'City disaster office estimate, relayed by police' }],
  [{ id: 'sinulog', label: 'Sinulog', map: 'off', act: 6, Body: Sinulog, More: SinulogMore, sources: ['SIN-05', 'SIN-06', 'SIN-07', 'SIN-02', 'SIN-04', 'SIN-01'], from: 'SunStar, 18 January' }],
  [{ id: 'pride', label: 'Pride', map: 'off', Body: Pride, More: PrideMore, sources: ['PRI-01', 'PRI-02'], from: 'Cebu Pride Movement, via The Freeman' }],
  [
    { id: 'binaliw', label: 'Binaliw', map: 'binaliw', Body: Binaliw, More: BinaliwMore, sources: ['BIN-01', 'BIN-06', 'BIN-02', 'BIN-07', 'BIN-04'], from: 'City officials, as reported, January', silent: true, quiet: true },
    { id: 'after', label: 'Afterwards', map: 'off', Body: After, More: AfterMore, sources: ['GAR-01', 'GAR-08', 'GAR-02', 'GAR-03', 'BIN-05', 'BIN-08', 'GEO-LEN'], from: 'SunStar; The Freeman, to December', silent: true, quiet: true },
  ],
  [
    { id: 'accounts', label: 'Two accounts', map: 'off', Body: Accounts, More: AccountsMore, sources: ['STR-03', 'STR-04', 'STR-01', 'STR-02'], from: 'SunStar; The Manila Times; Rappler, March' },
    { id: 'fuel', label: 'A day’s pay', map: 'off', act: 5, Body: Fuel, More: FuelMore, sources: ['JEE-04', 'JEE-02', 'JEE-01', 'COL-DSL-APR', 'TRN-00', 'TRN-01'], from: 'The Freeman, 7 April; PSA' },
  ],
  [
    { id: 'turns', label: 'By turns', map: 'power', act: 20, Body: Turns, More: TurnsMore, sources: ['PWR-05', 'PWR-03', 'PWR-01', 'PWR-02'], from: 'Visayan Electric schedules, as reported' },
    { id: 'kinds', label: 'Three kinds', map: 'off', Body: Kinds, More: KindsMore, sources: ['PWR-14', 'PWR-08', 'PWR-09'], from: 'Visayan Electric notices, our count; SunStar' },
    { id: 'longer', label: 'Longer', map: 'off', Body: Longer, More: LongerMore, sources: ['PWR-07', 'PWR-10', 'PWR-11', 'PWR-12', 'PWR-13'], from: 'InsiderPH; The Manila Times; The Freeman' },
  ],
  [
    { id: 'haze', label: 'The number', map: 'haze', act: 9, Body: Haze, More: HazeMore, sources: ['HAZ-01', 'HAZ-02', 'HAZ-03', 'HAZ-04'], from: 'Environmental Management Bureau, as reported', silent: true, quiet: true },
    { id: 'source', label: 'Where it came from', map: 'haze', Body: Source, More: SourceMore, sources: ['HAZ-05'], from: 'SunStar, 7 October', silent: true, quiet: true },
  ],
  [
    { id: 'hundred', label: '₱100', map: 'off', act: 15, Body: Hundred, More: HundredMore, sources: RET.slice(0, 8), from: `PSA retail prices, City of Cebu, ${span}`, quiz: true, sound: 'settle' },
    { id: 'climb', label: 'What climbed', map: 'off', act: 7, Body: Climb, More: ClimbMore, sources: [...RET, ...both('01', '02', '10')], from: `PSA, City of Cebu, ${span}` },
    { id: 'light', label: 'The light', tone: 'night', map: 'off', Body: Light, More: LightMore, sources: ['ELC-01', 'ELC-02', 'ELC-03', ...both('06')], from: 'Visayan Electric rates, wider than Cebu City' },
  ],
  [
    { id: 'courts', label: 'How many courts', map: 'courts', act: 7, Body: Courts, More: CourtsMore, sources: ['CRT-01', 'CRT-02', 'CRT-03', 'SPT-05', 'SPT-06', 'CRT-04', 'SPT-02'], from: 'Pickleballer.ph directory, 23 November', quiz: true, sound: 'ball' },
    { id: 'room', label: 'Who gets the room', map: 'off', Body: Room, More: RoomMore, sources: ['CRT-05', 'CRT-06', 'PLA-04', 'SKA-02', 'CRT-07', 'CRT-08'], from: 'The Freeman; Bombo Radyo; SunStar, April to December' },
  ],
  [
    { id: 'arena', label: 'The arena', map: 'off', Body: Arena, More: ArenaMore, sources: ['ARN-04', 'ARN-01'], from: 'Tiebreaker Times, October', sound: 'hall' },
    { id: 'ceiling', label: 'The ceiling', map: 'off', Body: Ceiling, More: CeilingMore, sources: ['ARN-02', 'ARN-03'], from: 'SunStar, 13 and 22 November' },
  ],
  [
    { id: 'sheet', label: 'First places', map: 'off', Body: Sheet, More: SheetMore, sources: ['TOP-01', 'TOP-02', 'TOP-05'], from: 'Our count from school and press reports' },
    { id: 'people', label: 'Three of them', map: 'off', Body: People, More: PeopleMore, sources: ['TOP-03', 'TOP-04'], from: 'Published interviews, August to October' },
  ],
  [
    { id: 'recall', label: 'What you remembered', map: 'off', Body: Recall, sources: [], from: '' },
  ],
];

/** Two questions are asked on the map that then answers them. */
const OPENING: Partial<Record<string, Mode>> = { walk: 'dawn', turns: 'power' };

/** A section opens on its introduction. Every chapter with a clue opens on that: a date and a detail, and the question whether the reader remembers. */
export const SCENES: SceneDef[] = told.flatMap((scenes, chapter) => {
  const { tone, clue, title, sound, part } = CHAPTERS[chapter];
  const all: SceneDef[] = scenes.map((s) => ({ ...s, chapter, tone: s.tone ?? tone }));
  if (clue) all.unshift({ id: `when-${scenes[0].id}`, chapter, label: clue.date, tone, map: OPENING[scenes[0].id] ?? 'off', Body: () => <Opener chapter={chapter} scene={scenes[0].id} />, sources: [], from: '', opener: true, silent: all[0].silent, sound: all[0].silent ? undefined : sound });
  if (part !== undefined && CHAPTERS[chapter - 1].part !== part && inPart(part).length > 1) {
    const { title: label, tone: light, quiet } = PARTS[part];
    all.unshift({ id: `part-${part + 1}`, chapter, part, label, tone: light, map: 'ground', Body: () => <PartOpener part={part} />, sources: [], from: '', silent: quiet, quiet });
  }
  if (!title) throw new Error('a chapter needs a title');
  return all;
});
