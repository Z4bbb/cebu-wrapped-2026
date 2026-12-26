import type { Sound } from './sound';

/** Seven flat colours, each with a job; styles.css says which. */
export type Tone = 'night' | 'amber' | 'white' | 'plain' | 'sea' | 'haze' | 'court';

/** The four sections. They group stories by what they share; none of them says that one story caused another. */
export interface Part {
  title: string;
  /** Read on the section's opening screen. A section of one story has no such screen: the story opens it. */
  intro: string;
  tone: Tone;
  /** No movement or sound where the section holds deaths. */
  quiet?: boolean;
}
export const PARTS: Part[] = [
  { title: 'On Foot', tone: 'night', intro: 'Three days this year, traffic gave way to people.' },
  { title: 'What the City Leans On', tone: 'plain', quiet: true, intro: 'A place for the trash. A ride to work. Light after dark. Air. Dinner. You notice them on the day something goes wrong. These are separate stories, and in the first one, people died.' },
  { title: 'Making Room', tone: 'court', intro: 'A new game needed floors. Big shows needed a stage. The city found space for both, and then came the questions.' },
  { title: 'Cebu at the Top', tone: 'white', intro: '' },
];

export interface Chapter {
  title: string;
  tone: Tone;
  /** Which section it is in. The cover and the ending are in none. */
  part?: number;
  /** The day it happened, or the time it covers. Shown on every scene of the story. */
  when: string;
  /** The memory clue that opens the chapter: a date and one detail, before the title is given. Binaliw has none. */
  clue?: { date: string; line: string };
  /** Heard on the opening question. Only two have one. */
  sound?: Sound;
}

export const CHAPTERS: Chapter[] = [
  { title: 'How much of 2026 do you remember?', tone: 'night', when: '' },

  { part: 0, title: 'Before Sunrise', tone: 'night', when: '8 January', clue: { date: '8 January', line: '4:20 in the morning. The city was dark, and people were already walking.' }, sound: 'crickets' },
  { part: 0, title: 'The City in Motion', tone: 'amber', when: '18 January', clue: { date: '18 January', line: 'The biggest street party of the year. This time, it ended early.' } },
  { part: 0, title: 'A City That Showed Up', tone: 'white', when: '27 June', clue: { date: '27 June', line: 'From the Capitol to Plaza Independencia, the road filled with people.' } },

  { part: 1, title: 'What Was Left Behind', tone: 'plain', when: '8 January, and after' },
  { part: 1, title: 'Two Strikes in March', tone: 'sea', when: '19 to 27 March', clue: { date: '19 March', line: 'On some routes, the jeepney didn’t come.' } },
  { part: 1, title: 'When the Lights Went Out', tone: 'night', when: 'May to September', clue: { date: '13 May', line: 'Late in the afternoon, the power went out in parts of the city. On purpose.' }, sound: 'hum' },
  { part: 1, title: 'Smoke From Somewhere Else', tone: 'haze', when: 'September to October', clue: { date: '2 September', line: 'Classrooms emptied, and the air had a number.' } },
  { part: 1, title: 'What Home Cost', tone: 'amber', when: 'January to November' },

  { part: 2, title: 'A Court of Its Own', tone: 'court', when: 'Throughout 2026', clue: { date: 'All year', line: 'Inside some of the city’s warehouses there were nets, and lines painted on the floor.' } },
  { part: 2, title: 'The New Stage', tone: 'sea', when: 'July to November', clue: { date: '11 July', line: 'The doors opened by the sea at South Road. BINI played first.' } },

  { part: 3, title: 'Cebu at the Top', tone: 'white', when: 'February to November', clue: { date: 'Exam season, again', line: 'Another results list went up. At the top of it, a school from Cebu.' } },

  { title: 'Your 2026', tone: 'night', when: '' },
];
/** The stories, without the cover and the ending, each with its place in its section. */
export const STORIES = CHAPTERS.map((c, n) => ({ ...c, n })).slice(1, -1).map((c, _, all) => {
  const own = all.filter((s) => s.part === c.part);
  return { ...c, part: c.part!, place: own.findIndex((s) => s.n === c.n) + 1, of: own.length };
});
export const inPart = (part: number) => STORIES.filter((s) => s.part === part);
/** The one chapter that is never part of the memory game, a sound or a share image. */
export const BINALIW_CHAPTER = CHAPTERS.findIndex((c) => c.title === 'What Was Left Behind');
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const inWords = (n: number) => WORDS[n];
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
/** "eleven" */
export const HOW_MANY = inWords(STORIES.length);
