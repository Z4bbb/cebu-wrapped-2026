/**
 * Goes through the story as readers do, with the preview server running on 4333: letting it start, holding it, answering, letting it run to the end.
 * node scripts/journey-check.mjs [pictures folder]    ENGINE=webkit|firefox BROWSER_PATH=... or BROWSER_CHANNEL=chrome    SIZE=390x844
 * ONLY=control,guess runs just those; the others are whole, finger, swipe, zoom, kept, line, away, calm, awake
 */
import * as pw from 'playwright-core';
const out = process.argv[2]; const [W, H] = (process.env.SIZE ?? '390x844').split('x').map(Number);
const shot = (p, name) => out && p.screenshot({ path: `${out}/${name}.png` });
const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
const b = await pw[process.env.ENGINE ?? 'chromium'].launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const open = async (w = W, h = H, o = {}) => { const p = await b.newPage({ viewport: { width: w, height: h }, ...o }); p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); if (o.fast) await p.addInitScript((k) => { const si = window.setInterval; window.setInterval = (f, t) => si(f, Math.max(16, t / k)); const n = performance.now.bind(performance); performance.now = () => n() * k; window.turns = [['cover', 0]]; const turn = history.replaceState.bind(history); history.replaceState = (a, b, u) => { window.turns.push([String(u).slice(2), performance.now()]); turn(a, b, u); }; }, o.fast); await p.goto('http://localhost:4333/'); await p.waitForTimeout(500); return p; };
const at = (p) => p.evaluate(() => location.hash.slice(2) || 'cover'); const jump = async (p, id) => { await p.evaluate((i) => { location.hash = '#/' + i; }, id); await p.waitForTimeout(250); };
const btn = (p, name) => p.getByRole('button', { name, exact: true });
// A + C: start, pause mid-scene, everything stands still, resume from there, back, skip, replay
const control = async () => {
  const p = await open(); ok(await btn(p, 'Pause').count() === 1 && await btn(p, 'Play the story').count() === 0, 'it does not play by itself');
  ok(!/right for next/i.test(await p.locator('.story').innerText()), 'the cover explains how to move'); await p.waitForTimeout(4500); await shot(p, 'cover');
  await p.waitForFunction(() => location.hash === '#/when-walk', null, { timeout: 5000 }).catch(() => bad.push('it does not start by itself')); await p.waitForTimeout(700); await shot(p, 'hint');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(2300);
  await btn(p, 'Pause').click(); const snap = () => p.evaluate(() => [document.querySelector('.giant b').textContent, getComputedStyle(document.querySelector('.progress')).getPropertyValue('--run'), getComputedStyle(document.querySelector('.city')).transform, [...document.querySelectorAll('.walkers-on')].map((e) => getComputedStyle(e).opacity).join(), [...document.querySelectorAll('.scene-now .r')].map((e) => getComputedStyle(e).opacity).join()].join('|'));
  // WebKit draws one more frame before a pause holds
  await p.waitForTimeout(120); const one = await snap(); await p.waitForTimeout(3000); const two = await snap(); ok(one === two, 'paused, but something moved'); console.log('paused at', one.split('|')[0], one.split('|')[1]);
  await shot(p, 'paused');
  await btn(p, 'Play the story').click(); await p.waitForTimeout(400); const three = await snap(); const n = (s) => Number(s.split('|')[0].replace(/\D/g, '')); ok(n(three) >= n(one) && Number(three.split('|')[1]) > Number(one.split('|')[1]), 'resume did not carry on'); ok(Number(three.split('|')[1]) < Number(one.split('|')[1]) + 0.12, 'resume jumped');
  await p.waitForTimeout(3500); ok(n(await snap()) === 240000, 'the count did not finish after resuming');
  await btn(p, 'Pause').click(); await btn(p, 'Back').press('Enter'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400); ok(await at(p) === 'when-walk', 'back'); ok(await btn(p, 'Play the story').count() === 1, 'turning a page while paused started the story'); await p.waitForTimeout(9000); ok(await at(p) === 'when-walk', 'the story went on by itself after a page was turned while paused');
  await p.keyboard.press('Space'); ok(await btn(p, 'Pause').count() === 1, 'space plays'); await p.keyboard.press('Space'); ok(await btn(p, 'Play the story').count() === 1, 'space pauses');
  await jump(p, 'recall'); await btn(p, 'Start over').click(); await p.waitForTimeout(400); ok(await at(p) === 'cover' && await btn(p, 'Pause').count() === 1, 'replay');
  await p.close();
};
// The finger stays down and everything stands still; let go, and it carries on without turning the page. A short tap still turns it
const finger = async () => {
  const p = await open(W, H, { hasTouch: true, isMobile: true }); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500); ok(await at(p) === 'walk', 'not on the walk');
  const run = () => p.evaluate(() => document.querySelector('.giant b').textContent + '|' + getComputedStyle(document.querySelector('.progress')).getPropertyValue('--run')); const cdp = await p.context().newCDPSession(p);
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  for (const [x, y, name] of [[300, 300, 'the scene'], [W - 40, H - 25, 'the unseen Next button']]) { await touch('touchStart', [{ x, y }]); await p.waitForTimeout(450); const one = await run(); await p.waitForTimeout(1200); ok(await run() === one, `a finger on ${name} does not hold the story`); await touch('touchEnd', []); await p.waitForTimeout(500); ok(await at(p) === 'walk', `letting go of ${name} turned the page`); ok(await run() !== one, `it did not go on after a hold on ${name}`); }
  await p.touchscreen.tap(300, 300); await p.waitForTimeout(300); ok(await at(p) === 'when-sinulog', 'a tap after a hold does not turn the page');
  await p.mouse.move(300, 300); await p.close();
};
/** Records every position of the line at the top, and reports any step back or leap ahead while the story goes on. */
const steady = async (p) => { await p.evaluate(() => { window.steps = []; const sum = () => [...document.querySelectorAll('.progress b')].reduce((a, e) => a + e.getBoundingClientRect().width / e.parentElement.getBoundingClientRect().width, 0); let was = sum(); const look = () => { const now = sum(); if (now < was - 0.004 || now > was + 0.12) window.steps.push(`${location.hash} ${was.toFixed(3)} to ${now.toFixed(3)}`); was = now; requestAnimationFrame(look); }; look(); }); return () => p.evaluate(() => window.steps); };
const line = async () => {
  const p = await open(); const wrong = await steady(p); await p.waitForTimeout(16500); ok(await at(p) !== 'cover', 'did not start');
  await btn(p, 'Pause').click(); await p.waitForTimeout(400); await btn(p, 'Play the story').click(); await p.waitForTimeout(2500); const w = await wrong(); ok(!w.length, 'the line at the top jumped: ' + w.join('; ')); await p.close();
};
// D: a guess is left open for ten seconds, then the answer comes by itself; answered sooner, it goes on sooner
const guess = async () => {
  const p = await open(); await jump(p, 'when-courts'); await btn(p, 'Play the story').click(); await p.keyboard.press('ArrowRight'); const t0 = Date.now(); await p.waitForTimeout(400); const wrong = await steady(p); await p.waitForTimeout(2900);
  ok(!/answer in/i.test(await p.locator('.scene-now').innerText()), 'a timer shows on the guess'); ok(await p.locator('.lay-courts.open').count() === 0, 'the answer came too soon'); await shot(p, 'guess');
  await p.locator('.bar button').last().click(); await p.waitForTimeout(2500); await p.keyboard.press('Escape');
  await p.locator('.lay-courts.open').waitFor({ timeout: 9000 }).catch(() => bad.push('the answer did not come by itself')); const took = (Date.now() - t0) / 1000; ok(took > 12 && took < 13.8, `the answer came after ${took}s, 2.5 of them held`);
  ok(!(await p.locator('.scene-now').innerText()).includes('Your guess'), 'it speaks of a guess nobody made'); await p.waitForTimeout(1500); const w = await wrong(); ok(!w.length, 'the line jumped at a guess: ' + w.join('; '));
  await jump(p, 'hundred'); await jump(p, 'when-courts'); await p.close(); const q = await open(); await jump(q, 'courts'); await btn(q, 'Play the story').click(); await q.waitForTimeout(600); return answered(q);
};
const answered = async (p) => {
  await p.locator('.choices button').nth(1).click(); await p.waitForTimeout(300); ok(await p.locator('.lay-courts.open').count() === 1, 'no answer'); await p.waitForFunction(() => location.hash === '#/room', null, { timeout: 26000 }).catch(() => bad.push('did not go on after the guess')); await p.close();
};
// B: the whole story, played five times as fast, timed
const whole = async (w, h) => {
  const p = await open(w, h, { fast: 8 }); const t0 = Date.now(); let last = ''; const seen = []; const read = {};
  while (Date.now() - t0 < 95000) { const h2 = await at(p); if (h2 !== last) { seen.push([h2, Date.now()]); last = h2; } if (h2 === 'recall') break;
    const [on, words] = await p.evaluate(() => { const here = document.querySelector('.scene-now'); const all = document.createTreeWalker(here, NodeFilter.SHOW_TEXT); let n = 0; while (all.nextNode()) if (!all.currentNode.parentElement.closest('svg, select, button, .sr-only, [aria-hidden=true]')) n += (all.currentNode.textContent.match(/\S*[\p{L}\p{N}]\S*/gu) ?? []).length; return [here.id, n]; }); read[on] = Math.max(read[on] ?? 0, words);
    // a shape nobody gave a colour comes out black, which no scene uses
    const plain = await p.evaluate(() => [...document.querySelectorAll('.story svg :is(path, circle, rect, text)')].find((e) => getComputedStyle(e).fill === 'rgb(0, 0, 0)' && e.getClientRects().length && (e.tagName === 'text' || !e.closest('.wire') && Math.min(e.getBBox().width, e.getBBox().height) > 1))?.outerHTML.slice(0, 80)); ok(!plain, `${h2}: no colour given to ${plain}`); await p.waitForTimeout(40); }
  // pace: a clue about six seconds, a scene seven to eighteen, and never faster than 220 words a minute, except the exam list, which is looked at rather than read
  const turns = await p.evaluate(() => window.turns); const secs = turns.slice(1).map(([, t], i) => [turns[i][0], (t - turns[i][1]) / 1000]);
  for (const [s, t] of secs) { const guess = ['courts', 'hundred'].includes(s) ? 10 : 0; const [low, high] = s.startsWith('when-') ? [5.2, 7.5] : [6.4, 19 + guess]; ok(t >= low && t <= high, `${s} stays ${t.toFixed(1)} s`); if (s !== 'sheet' && s !== 'cover') ok(read[s] / (t - guess) * 60 < 228, `${s}: ${read[s]} words in ${t.toFixed(1)} s is too fast`); }
  const total = secs.reduce((n, [, t]) => n + t, 0) / 60; ok(total > 6.25 && total < 6.75, `the story should take about 6\u00bd minutes, and it took ${total.toFixed(2)}`); console.log(secs.map(([s, t]) => `${s} ${t.toFixed(1)}s ${read[s]}w`).join(', '));
  ok(seen.length === 32 && last === 'recall', `${w}: played ${seen.length} scenes, ended on ${last}`); console.log(w, 'minutes', total.toFixed(2)); await p.close();
};
// a panel, a tab left behind and a typed address
const away = async () => {
  const p = await open(); for (let i = 0; i < 2; i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(2200);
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
  const p = await open(W, H, { reducedMotion: 'reduce' }); await p.waitForTimeout(8000); ok(await at(p) === 'cover', 'reduced motion: it started by itself'); await btn(p, 'Play the story').click(); for (let i = 0; i < 2; i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => [...document.querySelectorAll('.scene-now .r')].every((e) => getComputedStyle(e).opacity === '1') && document.getAnimations().length === 0), 'reduced motion hides or moves something'); await p.waitForFunction(() => location.hash !== '#/walk', null, { timeout: 30000 }).catch(() => bad.push('reduced motion: does not play on')); await p.close();
};
// the screen is kept on while the story plays, and only then
const awake = async () => {
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => bad.push(e.message));
  await p.addInitScript(() => { window.locks = 0; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.locks++; let on = true; return { release: async () => { if (on) window.locks--; on = false; } }; } } }); });
  await p.goto('http://localhost:4333/'); await p.waitForTimeout(500); const locks = () => p.evaluate(() => window.locks);
  ok(await locks() === 1, 'the screen may go dark while playing'); await btn(p, 'Pause').click(); await p.waitForTimeout(100); ok(await locks() === 0, 'the screen is kept on while paused');
  await btn(p, 'Play the story').click(); await p.waitForTimeout(100); ok(await locks() === 1, 'the screen is not kept on after resuming'); await jump(p, 'recall'); ok(await locks() === 0, 'the screen is kept on at the end');
  await p.evaluate(() => { navigator.wakeLock.request = async () => { throw new Error('refused'); }; }); await btn(p, 'Start over').click(); await p.waitForFunction(() => location.hash === '#/when-walk', null, { timeout: 12000 }).catch(() => bad.push('it does not play when the screen lock is refused')); await p.close();
};
// the words go with the finger: let go early and they come back, let go further on and the page turns; at the start there is nowhere to go back to
const swipe = async () => {
  const p = await open(W, H, { hasTouch: true, isMobile: true }); await btn(p, 'Pause').click(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500);
  const cdp = await p.context().newCDPSession(p); const touch = (type, x, y = 420) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const pull = async (from, to) => { await touch('touchStart', from); for (let i = 1; i <= 6; i++) { await touch('touchMove', from + ((to - from) * i) / 6); await p.waitForTimeout(20); } };
  const moved = () => p.evaluate(() => Math.round(parseFloat(getComputedStyle(document.querySelector('.scene-now')).translate) || 0));
  await pull(300, 262); const off = await moved(); ok(off < -20 && off > -45, `the words are ${off} px from where they were, with the finger at -38`); await touch('touchEnd'); await p.waitForTimeout(450); ok(await at(p) === 'when-walk' && await moved() === 0, 'a short pull did not come back');
  await pull(300, 130); ok(await moved() < -140, 'the words do not follow a long pull'); await shot(p, 'swipe'); await touch('touchEnd'); await p.waitForTimeout(1400); ok(await at(p) === 'walk' && await moved() === 0, 'a swipe did not turn the page');
  await pull(120, 300); await touch('touchEnd'); await p.waitForTimeout(1400); ok(await at(p) === 'when-walk', 'a swipe back did not go back');
  await p.touchscreen.tap(300, 420); await p.waitForTimeout(400); ok(await at(p) === 'walk', 'a tap after a swipe does not turn the page');
  await jump(p, 'cover'); await pull(120, 300); const held = await moved(); ok(held > 5 && held < 60, `the first page went ${held} px with the finger`); await touch('touchEnd'); await p.waitForTimeout(450); ok(await at(p) === 'cover' && await moved() === 0, 'the first page did not come back'); await p.close();
};
// pinched larger, the story waits and a tap turns no page, but the buttons still work
const zoom = async () => {
  const p = await open(W, H, { hasTouch: true, isMobile: true }); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(600); const cdp = await p.context().newCDPSession(p);
  const run = () => p.evaluate(() => getComputedStyle(document.querySelector('.progress')).getPropertyValue('--run')); const scale = () => p.evaluate(() => visualViewport.scale);
  const pinch = async (from, to) => { const two = (d) => [{ x: 195 - d, y: 420, id: 0 }, { x: 195 + d, y: 420, id: 1 }]; const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }); await touch('touchStart', two(from)); for (let i = 1; i <= 10; i++) { await touch('touchMove', two(from + ((to - from) * i) / 10)); await p.waitForTimeout(25); } await touch('touchEnd', []); await p.waitForTimeout(400); };
  await pinch(50, 150); ok(await scale() > 1.5, `two fingers do not zoom: ${await scale()}`); ok(await at(p) === 'when-walk', 'a pinch turned the page');
  const one = await run(); await p.waitForTimeout(1500); ok(await run() === one, 'the story goes on while the page is zoomed'); await p.touchscreen.tap(250, 420); await p.waitForTimeout(300); ok(await at(p) === 'when-walk', 'a tap while zoomed turned the page');
  await pinch(170, 25); await p.waitForTimeout(300); ok(await scale() < 1.05, 'it does not zoom back out'); ok(await run() !== one, 'the story does not go on after zooming out'); await p.close();
};
// answers outlast a reload, Start over opens the guesses again, and the browser's Back returns from a jump made in the contents
const keeps = async () => {
  const p = await open(); await p.keyboard.press('ArrowRight'); await p.locator('.scene-now .thirds button').first().click(); await p.waitForTimeout(1500); await jump(p, 'courts'); await p.locator('.scene-now .choices button').nth(1).click(); await p.waitForTimeout(200);
  await p.reload(); await p.waitForTimeout(500); ok(await p.locator('.lay-courts.open').count() === 1, 'a guess is lost when the page is loaded again'); await jump(p, 'walk'); ok(await p.locator('.answered').count() === 1, 'an answer is lost when the page is loaded again');
  await p.locator('.bar button').last().click(); await p.locator('.contents button', { hasText: /./ }).last().click(); await p.waitForTimeout(400); const there = await at(p); ok(there !== 'walk', 'the contents went nowhere'); await p.goBack(); await p.waitForTimeout(400); ok(await at(p) === 'walk' && await p.locator('#walk.scene-now').count() === 1, `Back from ${there} went to ${await at(p)}`);
  await jump(p, 'recall'); await btn(p, 'Start over').click(); await p.waitForTimeout(300); await jump(p, 'courts'); ok(await p.locator('.lay-courts.open').count() === 0, 'told again, the guess is already answered');
  await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await p.locator('.choices button').first().click(); await p.waitForTimeout(200); ok(await p.locator('.lay-courts.open').count() === 1, 'without storage a guess does not work'); await p.close();
};
const all = { whole: () => whole(W, H), control, guess, finger, swipe, zoom, kept: keeps, line, away, calm, awake }; const jobs = Object.keys(all).filter((k) => !process.env.ONLY || process.env.ONLY.split(',').includes(k)).map((k) => all[k]); await Promise.all([0, 1, 2].map(async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await j().catch((e) => bad.push(j.name + ': ' + e.message.split('\n').slice(0, 4).join(' '))); }));
await b.close(); if (bad.length) process.exitCode = 1; console.log(bad.length ? 'PROBLEMS\n' + [...new Set(bad)].join('\n') : 'journeys: all passed');
