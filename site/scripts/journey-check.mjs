/**
 * Goes through the story as readers do, with the preview server running on 4333: starting it, holding it, answering, letting it run to the end.
 * node scripts/journey-check.mjs [pictures folder]    ENGINE=webkit|firefox BROWSER_PATH=... or BROWSER_CHANNEL=chrome    SIZE=390x844
 */
import * as pw from 'playwright-core';
const out = process.argv[2]; const [W, H] = (process.env.SIZE ?? '390x844').split('x').map(Number);
const shot = (p, name) => out && p.screenshot({ path: `${out}/${name}.png` });
const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
const b = await pw[process.env.ENGINE ?? 'chromium'].launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const open = async (w = W, h = H, o = {}) => { const p = await b.newPage({ viewport: { width: w, height: h }, ...o }); p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); if (o.fast) await p.addInitScript((k) => { const si = window.setInterval; window.setInterval = (f, t) => si(f, Math.max(16, t / k)); const n = performance.now.bind(performance); performance.now = () => n() * k; }, o.fast); await p.goto('http://localhost:4333/'); await p.waitForTimeout(500); return p; };
const at = (p) => p.evaluate(() => location.hash.slice(2) || 'cover'); const jump = async (p, id) => { await p.evaluate((i) => { location.hash = '#/' + i; }, id); await p.waitForTimeout(250); };
const btn = (p, name) => p.getByRole('button', { name, exact: true });
// A + C: start, pause mid-scene, everything stands still, resume from there, back, skip, replay
const control = async () => {
  const p = await open(); await shot(p, 'cover');
  await btn(p, 'Play the story').click(); await p.waitForTimeout(300); ok(await at(p) === 'part-1', 'play starts');
  ok((await p.locator('.from').innerText()).includes('go on'), 'no hint on how to move'); await p.waitForTimeout(700); await shot(p, 'hint');
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(2300);
  await btn(p, 'Pause').click(); const snap = () => p.evaluate(() => [document.querySelector('.giant b').textContent, getComputedStyle(document.querySelector('.progress')).getPropertyValue('--run'), getComputedStyle(document.querySelector('.city')).transform, [...document.querySelectorAll('.walkers-on')].map((e) => getComputedStyle(e).opacity).join(), [...document.querySelectorAll('.scene-now .r')].map((e) => getComputedStyle(e).opacity).join()].join('|'));
  // WebKit draws one more frame before a pause holds
  await p.waitForTimeout(120); const one = await snap(); await p.waitForTimeout(3000); const two = await snap(); ok(one === two, 'paused, but something moved'); console.log('paused at', one.split('|')[0], one.split('|')[1]);
  await shot(p, 'paused');
  await btn(p, 'Play the story').click(); await p.waitForTimeout(400); const three = await snap(); const n = (s) => Number(s.split('|')[0].replace(/\D/g, '')); ok(n(three) >= n(one) && Number(three.split('|')[1]) > Number(one.split('|')[1]), 'resume did not carry on'); ok(Number(three.split('|')[1]) < Number(one.split('|')[1]) + 0.12, 'resume jumped');
  await p.waitForTimeout(3500); ok(n(await snap()) === 240000, 'the count did not finish after resuming');
  await btn(p, 'Pause').click(); await btn(p, 'Back').click(); await p.waitForTimeout(400); ok(await at(p) === 'when-walk', 'back'); ok(await btn(p, 'Play the story').count() === 1, 'turning a page while paused started the story'); await p.waitForTimeout(9000); ok(await at(p) === 'when-walk', 'the story went on by itself after a page was turned while paused');
  await p.keyboard.press('Space'); ok(await btn(p, 'Pause').count() === 1, 'space plays'); await p.keyboard.press('Space'); ok(await btn(p, 'Play the story').count() === 1, 'space pauses');
  await jump(p, 'recall'); await btn(p, 'Start over').click(); await p.waitForTimeout(400); ok(await at(p) === 'cover', 'replay');
  await p.close();
};
// D: a guess waits, however long, then gives its answer and goes on
const guess = async () => {
  const p = await open(); await jump(p, 'when-courts'); await btn(p, 'Play the story').click(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1200);
  ok((await p.locator('.from').innerText()).includes('waiting'), 'does not say it is waiting'); await shot(p, 'guess'); await p.waitForTimeout(16000); ok(await at(p) === 'courts' && !(await p.locator('.lay-courts.open').count()), 'the guess did not wait');
  await p.locator('.choices button').nth(1).click(); await p.waitForTimeout(300); ok(await p.locator('.lay-courts.open').count() === 1, 'no answer'); await p.waitForFunction(() => location.hash === '#/room', null, { timeout: 26000 }).catch(() => bad.push('did not go on after the guess')); await p.close();
};
// B: the whole story, played five times as fast, timed
const whole = async (w, h) => {
  const p = await open(w, h, { fast: 8 }); await btn(p, 'Play the story').click(); const t0 = Date.now(); let last = ''; const seen = [];
  while (Date.now() - t0 < 95000) { const h2 = await at(p); if (h2 !== last) { seen.push([h2, Date.now()]); last = h2; } if (h2 === 'recall') break;
    // a shape nobody gave a colour comes out black, which no scene uses
    const plain = await p.evaluate(() => [...document.querySelectorAll('.story svg :is(path, circle, rect, text)')].find((e) => getComputedStyle(e).fill === 'rgb(0, 0, 0)' && e.getClientRects().length && (e.tagName === 'text' || !e.closest('.wire') && Math.min(e.getBBox().width, e.getBBox().height) > 1))?.outerHTML.slice(0, 80)); ok(!plain, `${h2}: no colour given to ${plain}`); if (['courts', 'hundred'].includes(h2) && await p.locator('.scene-now .choices:not(.thirds) button').count()) await p.locator('.scene-now .choices button').first().click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(40); }
  ok(seen.length === 35 - 1 && last === 'recall', `${w}: played ${seen.length} scenes, ended on ${last}`); console.log(w, 'minutes', ((Date.now() - t0) * 8 / 60000).toFixed(1), seen.slice(1).map(([s], i) => `${seen[i][0]} ${Math.round((seen[i + 1][1] - seen[i][1]) * 8 / 1000)}`).join(', ')); await p.close();
};
// a panel, a tab left behind and a typed address
const away = async () => {
  const p = await open(); await btn(p, 'Play the story').click(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(2200);
  const run = () => p.evaluate(() => document.querySelector('.giant b').textContent + getComputedStyle(document.querySelector('.progress')).getPropertyValue('--run'));
  await p.locator('.bar button').last().click(); await p.waitForTimeout(150); const one = await run(); await p.waitForTimeout(2500); ok(await run() === one, 'went on behind an open panel'); await p.keyboard.press('Escape'); await p.waitForTimeout(500); ok(await run() !== one, 'did not go on after the panel closed');
  const tab = (h) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  await tab(true); await p.waitForTimeout(150); const two = await run(); await p.waitForTimeout(1500); ok(await run() === two, 'went on in a hidden tab'); await tab(false); await p.waitForTimeout(500); ok(await run() !== two, 'did not go on when the tab came back');
  // the map fades where it stands when a scene has no use for it
  for (const id of ['walk', 'turns', 'courts']) { await jump(p, id); if (await p.locator('.scene-now .choices:not(.thirds) button').count()) await p.locator('.scene-now .choices button').first().click(); await p.waitForTimeout(1500); const where = () => p.evaluate(() => getComputedStyle(document.querySelector('.city')).transform); const stood = await where(); await p.keyboard.press('ArrowRight'); await p.waitForFunction((i) => location.hash !== '#/' + i, id); await p.waitForTimeout(60); ok(await p.locator('.city-off').count() === 1 && await where() === stood, `${id}: the map jumped as it left`); }
  await jump(p, 'recall'); const plain = await p.evaluate(() => [...document.querySelectorAll('.story svg :is(path, circle, text)')].some((e) => getComputedStyle(e).fill === 'rgb(0, 0, 0)' && e.getClientRects().length && (e.tagName === 'text' || !e.closest('.wire') && Math.min(e.getBBox().width, e.getBBox().height) > 1))); ok(!plain, 'the ending has shapes with no colour');
  await jump(p, 'pride'); ok(await btn(p, 'Play the story').count() === 1, 'a typed address started playing'); await p.close();
};
// F: reduced motion: all words there at once, and it still plays
const calm = async () => {
  const p = await open(W, H, { reducedMotion: 'reduce' }); await btn(p, 'Play the story').click(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => [...document.querySelectorAll('.scene-now .r')].every((e) => getComputedStyle(e).opacity === '1') && document.getAnimations().length === 0), 'reduced motion hides or moves something'); await p.waitForFunction(() => location.hash !== '#/walk', null, { timeout: 30000 }).catch(() => bad.push('reduced motion: does not play on')); await p.close();
};
const jobs = [control, guess, away, () => whole(W, H), calm]; await Promise.all([0, 1].map(async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await j().catch((e) => bad.push(e.message.split('\n')[0])); }));
await b.close(); if (bad.length) process.exitCode = 1; console.log(bad.length ? 'PROBLEMS\n' + [...new Set(bad)].join('\n') : 'journeys: all passed');
