import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildCost } from '../chapters/costModel';
import { parseCsv } from '../data/csv';
import { yearPoster } from '../components/posterDraw';
import { shapes } from '../components/cityShape';
import { COURT, PLAN } from '../chapters/court';
import { cost, courts, metric, num, prices, top } from '../data';
import { dated } from '../components/sources';
import { GROUPS, Other } from '../pages/Other';
import { Report } from '../pages/Report';
import { Sources } from '../pages/Sources';
import { namedOn, TurnsMore } from '../chapters/Lights';
import { BINALIW_CHAPTER, HOW_MANY, inPart, PARTS, STORIES } from '../story/chapters';
import { CHAPTERS, SCENES } from '../story/scenes';

const root = new URL('../../../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root));
const register = parseCsv(read('data/publication/metrics.csv').toString('utf8'));
const text = (html: string) => html.replace(/<!-- -->/g, '').replaceAll('&nbsp;', ' ').replaceAll('\u00a0', ' ');
/** The page view renders every scene from the same components as the tap-through story, with every answer shown. */
/** A scene as it is read out: a big figure counts once, not in both its drawn and spoken forms. */
const heard = (id: string) => scene(id).replace(/<b aria-hidden="true">.*?<\/b>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const story = () => text(renderToStaticMarkup(<Report />));
/** One scene as the reader first sees it, without its sources sheet. */
const scene = (id: string) => { const { Body } = SCENES.find((s) => s.id === id)!; return text(renderToStaticMarkup(<Body />)); };
const other = () => text(renderToStaticMarkup(<Other />));

describe('publication data', () => {
  it('matches the checksums written by scripts/build_publication.py', () => {
    const checks = JSON.parse(read('data/publication/checks.json').toString('utf8'));
    for (const [name, sum] of Object.entries(checks.outputs_sha256 as Record<string, string>)) {
      expect(createHash('sha256').update(read(`data/publication/${name}`)).digest('hex'), name).toBe(sum);
    }
  });

  it('agrees between the chapter JSON and the metric register', () => {
    for (const row of cost.comparison) {
      expect(num(`${row.id}-CC`), `${row.id} city`).toBe(row.cebu_city_pct);
      expect(num(`${row.id}-PH`), `${row.id} national`).toBe(row.philippines_pct);
      expect(metric(`${row.id}-CC`).name).toContain(row.label);
    }
    for (const part of cost.contributions_to_cebu_city_all_items_points) expect(num(part.id)).toBe(part.points);
    const latest = cost.months[cost.months.length - 1] as 'Jan';
    for (const [geography, suffix] of [['Cebu City', 'CC'], ['Philippines', 'PH']]) {
      const s = cost.monthly_year_on_year.find((x) => x.geography === geography && x.code === '0' && x.household_group === 'all')!;
      expect(num(`COL-YOY-${suffix}`)).toBe(s.yoy_pct[latest]);
    }
  });

  it('fails on an unknown metric id', () => {
    expect(() => metric('COL-99-CC')).toThrow(/Unknown metric/);
  });
});

describe('the story', () => {
  it('keeps its order, and opens every story but Binaliw and the prices on a clue', () => {
    expect(SCENES.filter((s) => !s.opener).map((s) => s.id)).toEqual(['cover', 'walk', 'sinulog', 'pride', 'part-2', 'binaliw', 'after', 'accounts', 'fuel', 'turns', 'longer', 'haze', 'source', 'hundred', 'climb', 'light', 'courts', 'room', 'arena', 'ceiling', 'sheet', 'people', 'recall']);
    expect(CHAPTERS).toHaveLength(13); // cover, eleven stories, ending
    expect(HOW_MANY).toBe('eleven');
    const clued = [1, 2, 3, 5, 6, 7, 9, 10, 11]; // 4 is Binaliw; 8 opens on a guess about rice instead
    expect(CHAPTERS.flatMap((c, n) => (c.clue ? [n] : []))).toEqual(clued);
    expect(SCENES.filter((s) => s.opener).map((s) => s.chapter)).toEqual(clued);
    expect(CHAPTERS[BINALIW_CHAPTER].clue).toBeUndefined();
  });

  it('draws the court the same on both sides of the net', () => {
    const points = (d: string) => d.replace('Z', '').slice(1).split(/[ML]/).map((p) => p.split(',').map(Number));
    for (const d of [COURT.lines, COURT.mesh, COURT.tape]) for (const [x, y] of points(d)) expect(points(d).some(([a, b]) => Math.abs(a + x - 1000) < 0.2 && b === y), `${x},${y}`).toBe(true);
    // undo the camera: kitchen lines are 7 feet from the net on each side, baselines 22
    const feet = (y: number) => (2112 * 40) / (y + 900) - 70;
    const depths = [...new Set(points(COURT.lines).map(([, y]) => Math.round(feet(y) * 10) / 10))].sort((a, b) => a - b);
    expect(depths).toEqual([-22, -7, 7, 22]);
    // seen from above: nothing but the sidelines crosses the net at 22 feet
    const crossing = PLAN.lines.split('M').slice(1).flatMap((l) => { const p = points('M' + l); return p.slice(1).map((b, i) => [p[i], b]).filter(([a, b]) => Math.min(a[0], b[0]) < 22 && Math.max(a[0], b[0]) > 22).map(([a]) => a[1]); });
    expect(crossing.sort((a, b) => a - b)).toEqual([0, 20]);
  });

  it('groups the stories in four sections, warns before the one with deaths, and dates every story', () => {
    expect(PARTS.map((_, k) => inPart(k).length)).toEqual([3, 5, 2, 1]);
    expect(STORIES.map((s) => s.part)).toEqual([...STORIES.map((s) => s.part)].sort());
    expect(PARTS.map((p) => Boolean(p.intro)), 'only the section with deaths in it is introduced').toEqual([false, true, false, false]);
    PARTS.forEach((p, k) => {
      if (!p.intro) return;
      const at = SCENES.findIndex((s) => s.part === k);
      expect(SCENES[at + 1].chapter, p.title).toBe(inPart(k)[0].n);
      expect(scene(`part-${k + 1}`)).toContain('people died');
    });
    // a story that ran all year is not given a single month
    for (const s of STORIES) expect(s.when, s.title).toMatch(/\d|to|Throughout/);
    expect(scene('part-2')).toContain('separate stories');
    expect(story() + SCENES.map((s) => s.label).join()).not.toMatch(/market day|What It Took/i);
  });

  it('tells planned, rotating and sudden brownouts apart, and gives no total', () => {
    const html = text(renderToStaticMarkup(<TurnsMore />)) + scene('turns') + scene('longer');
    for (const phrase of ['at least 462', 'By turns', 'Planned', 'Sudden', 'asked the President', 'no report of an answer', 'north of the city', 'no public total', 'at least in part']) expect(html).toContain(phrase);
    expect(renderToStaticMarkup(<Report />)).toContain('an alert is not a blackout on your street');
    // Mabolo and Santo Niño were once missing from these lists
    const psgc = (name: string) => shapes.find((s) => s.name === name)!.psgc;
    expect(['brownout-0513', 'brownout-0817'].map((d) => namedOn(d).size)).toEqual([21, 25]);
    for (const d of ['brownout-0513', 'brownout-0817']) expect(namedOn(d).has(psgc('Mabolo')), d).toBe(true);
    expect(namedOn('brownout-0513').has(psgc('Santo Niño (Central)'))).toBe(true);
    expect(html).not.toMatch(/worst|most affected|crisis/i);
    expect(scene('longer'), 'it was asked for, not declared').not.toMatch(/declared/i);
    expect(html).not.toContain('15.69'); // the price of power is told in What Home Cost
  });

  it('gives every scene with a claim a registered source and a line saying where it comes from', () => {
    const known = new Set(register.map((m) => m.id));
    for (const s of SCENES.filter((x) => !x.opener && x.part === undefined && !['cover', 'recall'].includes(x.id))) {
      expect(s.from.length, s.id).toBeGreaterThan(5);
      expect(s.sources.length, s.id).toBeGreaterThan(0);
      for (const id of s.sources) expect(known.has(id), `${s.id} ${id}`).toBe(true);
    }
  });

  it('begins and ends on the question it asks', () => {
    expect(heard('cover')).toContain('How much of 2026 do you remember?');
    expect(heard('cover')).toContain('Eleven stories from Cebu City. Some you were there for.');
    expect(CHAPTERS[1].clue!.line).toContain('4:20 in the morning');
    expect(SCENES.at(-1)!.id).toBe('recall');
    expect(scene('recall')).toContain('The year, in eleven stories');
    expect(story()).not.toMatch(/16 December|lantern/);
    expect(story()).toContain('not from a survey');
  });

  it('tells the collapse plainly, silently and without a game', () => {
    const html = scene('binaliw');
    for (const phrase of ['Thirty-six people who worked there died', 'cause has not been formally established', 'volunteer rescuer also died']) expect(html).toContain(phrase);
    expect(html).not.toMatch(/<button|<canvas|caused by|37|recover|heal/i);
    expect(SCENES.filter((x) => x.chapter === BINALIW_CHAPTER).some((x) => x.sound), 'no sound').toBe(false);
    for (const id of ['part-2', 'binaliw', 'after', 'when-haze', 'haze', 'source']) expect(SCENES.find((s) => s.id === id)!.silent, id).toBe(true);
    expect(scene('recall')).toContain('What Was Left Behind');
    expect(yearPoster([1, 2, 3, 4], '').alt).not.toContain('What Was Left Behind');
    // the dead are never added up with the rescuer, or named
    expect(story() + other()).not.toMatch(/\b37 (people|deaths|workers|died)|thirty-seven|Ranido/i);
  });

  it('puts both accounts of the strike on one screen and settles neither', () => {
    const html = scene('accounts');
    for (const phrase of ['It said 60 to 70%', 'It said it saw no “significant changes” at key intersections', 'we could not settle it']) expect(html.replaceAll('&ldquo;', '“').replaceAll('&rdquo;', '”')).toContain(phrase);
    expect(html.match(/class="jeeps"/g), 'the city gave no count to draw').toHaveLength(1);
  });

  it('works out every ₱100 portion from the average price', () => {
    for (const i of prices.items) {
      expect(Math.round(100000 / i.now), i.id).toBeCloseTo(i.grams_now, -1);
      expect(100 * (i.now / i.before - 1), i.id).toBeCloseTo(i.change_pct, 0);
      expect(metric(`RET-${i.id.toUpperCase()}`).value).toBe(`${i.before.toFixed(2)} to ${i.now.toFixed(2)}`);
    }
  });

  it('counts each first placer and each court once', () => {
    expect(new Set(top.first.map((f) => f.name)).size).toBe(num('TOP-01'));
    for (const f of top.first) expect(f.url, f.name).toMatch(/^https:/);
    expect(heard('sheet')).toContain('at least 15 times');
    expect(courts.spots.reduce((a, s) => a + s.courts, 0)).toBe(num('CRT-01'));
    expect(story()).toContain('760 players entered');
    expect(story()).not.toMatch(/760 (regular|people play)/);
  });

  it('gives estimates, scope and limits beside the figures', () => {
    const html = story();
    for (const phrase of ['estimate for those on foot', 'registered marchers', 'does not cover structural strength', 'wider than Cebu City', 'A directory is not a census', 'December is not yet published', 'national', 'hundreds of names shared the ten places']) expect(html).toContain(phrase);
  });

  it('says who made each claim, on the screen that makes it', () => {
    expect(heard('sinulog')).toContain('SunStar reported');
    expect(heard('sinulog')).not.toMatch(/officials said that/i);
    expect(heard('fuel')).toMatch(/modern jeepney drivers.*a transport leader said/);
    expect(heard('walk')).toContain('police estimate was 160,000');
    expect(heard('after')).toMatch(/From late February.*Consolacion/);
  });

  it('speaks of no dated event as still to come once the reports have passed it', () => {
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const latest = register.map((m) => m.collected).filter((d) => /^\d{4}-/.test(d)).sort().at(-1)!;
    for (const [said, day, month] of (story() + other()).replace(/<[^>]+>/g, ' ').matchAll(/(?:is|are|was|were|will be) (?:set|scheduled|due|held) (?:for|on) (\d{1,2}) ([A-Z][a-z]+)/g)) {
      if (/(was|were) held/.test(said)) continue;
      expect(`2026-${String(MONTHS.indexOf(month) + 1).padStart(2, '0')}-${day.padStart(2, '0')}` > latest, said).toBe(true);
    }
  });

  it('claims no mood, cause or trend, and leaves out what was dropped', () => {
    const html = (story() + other() + renderToStaticMarkup(<Sources />)).replace(/href="[^"]*"/g, '');
    expect(html).not.toMatch(/tejero|ten players|resilien|healing|hopeful|despite everything|bounce back|boom\b|most popular|ASEAN|Reclub|corrupt|postal code|6000 Wrapped/i);
  });

  it('keeps the other stories dated, sourced and on their own page', () => {
    const entries = GROUPS.flatMap((g) => g.entries);
    for (const e of entries) { expect(e.date.length, e.name).toBeGreaterThan(3); expect(metric(e.id).url, e.name).toMatch(/^http/); }
    const html = other();
    for (const phrase of ['Michelin', '3,570', '87,000', '11,529 runners registered', '4,732', 'six or seven', '8,882 cases and 59 deaths', '190 people in Cebu City', '1,199', '10,234 people in the province', 'The year was not over', 'no official count that we could find']) expect(html).toContain(phrase);
    expect(html).not.toContain('Labitad'); // youth players are not named
    expect(story()).not.toContain('Michelin');
  });

  it('registers every metric it cites', () => {
    const cited = [...(story() + renderToStaticMarkup(<Sources />)).matchAll(/class="metric-id">([^<]+)</g)].map((m) => m[1]);
    expect(cited.length).toBeGreaterThan(15);
    const known = new Set(register.map((m) => m.id));
    for (const id of cited) expect(known.has(id), id).toBe(true);
  });

  it('refuses to publish copy the data no longer supports', () => {
    const changed = structuredClone(cost);
    changed.comparison[0].cebu_city_pct = 1;
    expect(() => buildCost(changed)).toThrow(/no longer supports/);
  });

  it('draws each food as long as its change, to the right if dearer and to the left if cheaper', () => {
    const drawn = [...scene('climb').matchAll(/<li class="(\w*)" style="--w:([\d.]+);--i:\d+"><span>([^<]+)<\/span><i [^>]*><\/i><b>([+−])([\d.]+)%<\/b>/g)];
    expect(drawn.length).toBe(9);
    const scale = Number(drawn[0][2]) / Number(drawn[0][5]);
    for (const [, fell, long, name, sign, pct] of drawn) {
      expect(Number(long) / Number(pct), name).toBeCloseTo(scale, 1);
      expect(fell === 'fell', name).toBe(sign === '−');
    }
  });

  it('gives every source a date a person can read, and never a day off', () => {
    const m = metric('BRGY-POP');
    expect(dated({ ...m, published_or_updated: 'Thu, 08 Jan 2026 09:36:09 PST', collected: '2026-12-23' })).toBe('published 8 January 2026, read 23 December 2026');
    expect(dated({ ...m, published_or_updated: '2026-07-04T23:30:00+08:00', collected: '2026-12-23' })).toBe('published 4 July 2026, read 23 December 2026');
    expect(dated({ ...m, published_or_updated: 'not recorded', collected: '2026-12-23' })).toBe('read 23 December 2026');
    for (const id of new Set(SCENES.flatMap((s) => s.sources))) expect(dated(metric(id)), id).toMatch(/\d{4}/);
    for (const id of new Set(SCENES.flatMap((s) => s.sources))) expect(dated(metric(id)), id).not.toMatch(/PST|T\d\d:|Invalid|\d{4}-\d\d/);
  });

  it('labels a complete year as a full year', () => {
    const full = structuredClone(cost);
    full.months = [...full.months, 'Dec'];
    for (const s of full.monthly_year_on_year) (s.yoy_pct as Record<string, number>).Dec = s.yoy_pct.Nov;
    const { period } = buildCost(full);
    expect(period.partial).toBe(false);
    expect(period.label).toBe('2026');
  });
});
