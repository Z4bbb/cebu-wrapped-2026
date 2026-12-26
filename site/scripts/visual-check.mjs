// Serves the built site, drives the installed Edge and checks every scene, every way of moving, sound, motion and contrast.
// Usage: npm run build && npm run check:visual   (screenshots land in site/shots/; takes about a minute)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer, preview } from 'vite';

const server = await preview({ preview: { port: 4317 }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const problems = [];
const ok = (truth, message) => { if (!truth) problems.push(message); };
mkdirSync('shots', { recursive: true });

const open = async (name, width, height, { hash = '', still = true, init } = {}) => {
  const touch = width < 800;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: still ? 'reduce' : 'no-preference' });
  page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  page.setDefaultTimeout(8000);
  if (init) await page.addInitScript(init);
  await page.goto(url + hash);
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const at = (page) => page.evaluate(() => location.hash.replace('#/', '') || 'cover');
const jump = async (page, id) => { await page.evaluate((i) => { location.hash = `#/${i}`; }, id); await page.locator(`section#${id}`).waitFor(); await page.waitForTimeout(250); };
const settle = (page) => page.waitForTimeout(200);

const scenes = ['cover', 'when-walk', 'walk', 'when-sinulog', 'sinulog', 'when-pride', 'pride', 'part-2', 'binaliw', 'after', 'when-accounts', 'accounts', 'fuel', 'when-turns', 'turns', 'longer', 'when-haze', 'haze', 'source', 'hundred', 'climb', 'light', 'when-courts', 'courts', 'room', 'when-arena', 'arena', 'ceiling', 'when-sheet', 'sheet', 'people', 'recall'];
const asking = ['courts', 'hundred'];

/** In the page: everything that is wrong with the scene on screen. */
const inspect = () => {
  const wrong = [];
  // the section names, the title and the buttons each have their own room
  const text = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const names = [...document.querySelectorAll('.progress span')].filter((e) => getComputedStyle(e).visibility === 'visible').map(text).filter((r) => r.width);
  const above = Math.max(...names.map((r) => r.bottom), ...[...document.querySelectorAll('.progress i')].map((e) => e.getBoundingClientRect().bottom));
  if (Math.min(...[...document.querySelectorAll('.tools button')].map((e) => e.getBoundingClientRect().top)) - above < 6) wrong.push('the header buttons touch the line above');
  if (names.some((r, i) => i && r.left - names[i - 1].right < 6)) wrong.push('section names run together');
  if (Math.max(...[...document.querySelectorAll('.tools button')].map((e) => e.getBoundingClientRect().bottom)) > document.querySelector('.stage').getBoundingClientRect().top + 1) wrong.push('the header runs into the scene');
  const stage = document.querySelector('.stage');
  if (innerHeight > 480 && stage.scrollHeight - stage.clientHeight > 1) wrong.push(`${stage.scrollHeight - stage.clientHeight}px too tall`);
  if (document.documentElement.scrollWidth > innerWidth) wrong.push('runs off the side');
  for (const el of stage.querySelectorAll('h1,h2,h3,p,span,b,li,button')) {
    const r = el.getBoundingClientRect();
    if (r.width && !el.classList.contains('sr-only') && (r.right > innerWidth + 2 || r.left < -8)) wrong.push(`"${el.textContent.slice(0, 24)}" is cut at the side`);
  }
  for (const el of document.querySelectorAll('.foot .button, .foot .steps button:not(.turn)')) { const r = el.getBoundingClientRect(); if (r.width && (r.right > innerWidth - 8 || r.left < 8)) wrong.push(`"${el.textContent.slice(0, 24)}" is cut in the footer`); }
  for (const el of stage.querySelectorAll('.words')) if (el.getBoundingClientRect().width < Math.min(260, innerWidth * 0.3)) wrong.push('the words are squeezed into a sliver');
  for (const el of stage.querySelectorAll('.pic li')) if (el.scrollHeight - el.clientHeight > 5) wrong.push(`"${el.textContent.slice(0, 24)}" runs into the next line`);
  // nothing in a scene may lie on top of its neighbour
  const parts = [...stage.querySelectorAll('.lay > *')].map((el) => [el, el.getBoundingClientRect()]).filter(([el, r]) => r.width && el.tagName !== 'svg');
  parts.forEach(([a, r], i) => parts.slice(i + 1).forEach(([b, q]) => { if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 4 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 4) wrong.push(`${a.className} overlaps ${b.className}`); }));
  for (const el of stage.querySelectorAll('.pic')) if (el.tagName !== 'svg' && el.scrollHeight - el.clientHeight > 8) wrong.push(`${el.className} spills ${el.scrollHeight - el.clientHeight}px`);
  for (const b of document.querySelectorAll('.story > :not(dialog) button, .stage select')) {
    const r = b.getBoundingClientRect();
    if (r.width && (r.width < 24 || r.height < 24)) wrong.push(`small target: ${b.getAttribute('aria-label') ?? b.textContent}`);
  }
  // contrast of words against the flat colour they sit on
  const rgb = (s) => s.match(/[\d.]+/g).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const field = rgb(getComputedStyle(document.querySelector('.field-new')).backgroundColor);
  for (const el of document.querySelectorAll('.stage *, .foot p, .where *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || el.closest('.sr-only, option, svg')) continue;
    let back = field;
    for (let p = el; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length < 4 || c[3] === 1) { back = c; break; } if (p.classList.contains('story')) break; }
    const s = getComputedStyle(el);
    const a = lum(rgb(s.color)); const b = lum(back);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && Number(s.fontWeight) >= 700);
    if (ratio < (big ? 3 : 4.5)) wrong.push(`contrast ${ratio.toFixed(1)} on "${el.textContent.slice(0, 24)}"`);
  }
  return [...new Set(wrong)];
};

const layout = async ([name, width, height]) => {
  const page = await open(name, width, height);
  for (const id of scenes) {
    await jump(page, id);
    for (const p of await page.evaluate(inspect)) problems.push(`${name} ${id}: ${p}`);
    await page.screenshot({ path: `shots/${name}-${id}.png` });
    const again = async (what) => {
      await page.waitForTimeout(100);
      ok(await at(page) === id, `${name}: ${what} moved the story`);
      for (const p of await page.evaluate(inspect)) problems.push(`${name} ${id} ${what}: ${p}`);
      await page.screenshot({ path: `shots/${name}-${id}-after.png` });
    };
    if (id === 'courts') { await page.locator('.choices button').first().click(); await again('answering'); }
    if (id === 'hundred') {
      ok(!(await page.locator('.stage').innerText()).includes('1.83'), `${name}: the answer shows before the guess`);
      await page.locator('.choices button').first().click(); await page.waitForTimeout(80);
      ok(await page.evaluate(() => document.activeElement?.tagName) === 'H2', `${name}: the guess lost the reader's place`);
      const before = await page.locator('.portion').textContent();
      await page.locator('.goods button').nth(5).click(); await again('choosing');
      ok(await page.locator('.portion').textContent() !== before, `${name}: the scale did not change`);
    }
    if (id === 'turns') {
      const dark = () => page.locator('.city .out path:not(.on)').count();
      ok(await dark() === 21, `${name}: ${await dark()} barangays dark on 13 May`);
      await page.locator('.goods button').nth(3).click();
      await page.getByLabel('Find your barangay').selectOption({ label: 'Mabolo' }); await again('looking up a barangay');
      ok(await dark() === 25, `${name}: ${await dark()} barangays dark on 17 August`);
      ok((await page.locator('.finder p').textContent()).includes('13 May, 17 August'), `${name}: the lookup gave the wrong days`);
    }
    if (id === 'recall') {
      ok(await page.locator('.dates button').count() === 10, `${name}: ten dates should have a light, and Binaliw none`);
      for (const n of [0, 4]) await page.locator('.dates button').nth(n).click();
      await again('lighting');
      ok(await page.locator('.dates [aria-pressed=true]').count() === 2, `${name}: two dates should be lit`);
    }
  }
  for (const [button, file] of [['Contents and settings', 'contents'], ['Sources and limits for this scene', 'info']]) {
    await page.getByRole('button', { name: button }).click();
    ok(await page.locator('dialog[open]').count() === 1, `${name}: ${file} did not open`);
    await page.waitForTimeout(100);
    await page.screenshot({ path: `shots/${name}-${file}.png` });
    await page.keyboard.press('Escape');
  }
  for (const path of ['report', 'other', 'sources', 'barangay/0730600001']) {
    await page.goto(`${url}#/${path}`); await page.locator('h1').first().waitFor().catch(() => {}); await page.waitForTimeout(150);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: ${path} runs off the side`);
    ok(await page.locator('h1').count() >= 1 && !(await page.locator('h1').first().textContent()).includes('not found'), `${name}: ${path} is empty`);
    await page.screenshot({ path: `shots/${name}-${path.split('/')[0]}.png`, fullPage: true });
  }
  await page.close();
};

// the reader's own text size set to twice the usual, and a laptop window zoomed to 200%: everything is on the screen or a scroll away
const enlarged = async () => {
  const large = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge', args: ['--blink-settings=defaultFontSize=32'] });
  await Promise.all([[large, 'text twice as large, phone', 390, 844], [large, 'text twice as large, laptop', 1280, 800], [browser, 'zoomed to 200%', 640, 400]].map(async ([from, name, width, height]) => {
    const page = await from.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); await page.goto(url); await page.evaluate(() => document.fonts.ready);
    for (const id of scenes) {
      await jump(page, id);
      const cut = await page.evaluate(() => [...document.querySelectorAll('.stage :is(h1, h2, p, li, button, b, span), .foot :is(p, a, button:not(.turn)), .tools button, .where b')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.sr-only') && (r.right > innerWidth + 2 || r.left < -2); }).map((e) => e.textContent.slice(0, 24)));
      ok(!cut.length, `${name} ${id}: "${cut[0]}" is cut at the side`);
      ok(await page.evaluate(() => { const t = document.querySelector('.tools').getBoundingClientRect(); const w = document.querySelector('.where').getBoundingClientRect(); return t.bottom <= document.querySelector('.stage').getBoundingClientRect().top + 2 && w.right <= t.left + 1; }), `${name} ${id}: the header runs into something`);
    }
    await page.close();
  }));
  await large.close();
};

const moving = async () => {
  // keys, all the way through and back
  const page = await open('keys', 1280, 720);
  const seen = ['cover'];
  for (let i = 0; i < 60 && seen.at(-1) !== 'recall'; i++) { await page.keyboard.press('ArrowRight'); await settle(page); const now = await at(page); if (now !== seen.at(-1)) seen.push(now); else ok(asking.includes(now), `keys: stuck on ${now}`); }
  ok(seen.join() === scenes.join(), `keys: order was ${seen}`);
  await page.keyboard.press('ArrowRight'); ok(await at(page) === 'recall', 'keys: went past the end');
  await page.keyboard.press('Home'); ok(await at(page) === 'cover', 'keys: Home');
  await page.keyboard.press('ArrowLeft'); ok(await at(page) === 'cover', 'keys: went before the start');
  // mouse: sides, buttons, wheel, dialogs
  await page.mouse.click(1000, 400); await settle(page); ok(await at(page) === 'when-walk', 'click on the right side');
  await page.mouse.click(60, 160); ok(await at(page) === 'cover', 'click on the left side');
  // Back and Next are not on screen, but the keyboard finds them, and then they show
  const seenNext = () => page.locator('.turn-on').evaluate((e) => getComputedStyle(e).opacity);
  ok(await seenNext() === '0', 'the Next button is on screen'); await page.locator('.tools button').last().focus();
  for (let i = 0; i < 6 && !(await page.evaluate(() => document.activeElement.matches('.turn-on'))); i++) await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement.matches('.turn-on')) && await seenNext() === '1', 'Next cannot be found with Tab, or does not show');
  await page.keyboard.press('Enter'); await settle(page); ok(await at(page) === 'when-walk', 'Next, with the keyboard');
  await page.getByRole('button', { name: 'Contents and settings' }).click();
  await page.keyboard.press('ArrowRight'); ok(await at(page) === 'when-walk', 'arrow keys moved the story behind an open dialog');
  await page.locator('.contents button', { hasText: 'Binaliw' }).click(); ok(await at(page) === 'binaliw', `contents went to ${await at(page)}`);
  await page.waitForTimeout(6000); ok(await at(page) === 'binaliw', 'a scene advanced on its own');
  // pressing play turns the pages, answers a passed question, waits for an open panel, and stops when asked
  await jump(page, 'cover'); await page.getByRole('button', { name: 'Play the story' }).click(); await page.waitForFunction(() => location.hash === '#/when-walk', null, { timeout: 9000 }).catch(() => problems.push('play did not start the story'));
  await page.getByRole('button', { name: 'Contents and settings' }).click(); await page.waitForTimeout(11000); ok(await at(page) === 'when-walk', 'play went on behind an open panel');
  await page.keyboard.press('Escape'); await page.waitForFunction(() => location.hash === '#/walk', null, { timeout: 15000 }).catch(() => problems.push('play did not turn the page'));
  await page.getByRole('button', { name: 'Pause' }).click(); ok(await page.getByRole('button', { name: 'Play the story' }).count() === 1, 'pause did not stop the story');
  // on a screen too short for the scene, next shows the rest before it moves on
  const short = await open('short', 320, 568, { hash: '#/room' });
  await short.getByRole('button', { name: 'Next' }).press('Enter'); await short.waitForTimeout(150);
  ok(await at(short) === 'room' && await short.evaluate(() => document.querySelector('.stage').scrollTop > 0), 'short screen: next skipped the rest of the scene');
  await short.screenshot({ path: 'shots/short-room.png' });
  await short.close();
  // a clue: the answer is remembered, moves on, and shows up at the end; going on without answering is fine too
  await jump(page, 'when-pride');
  await page.getByRole('button', { name: 'I remember' }).click(); await settle(page);
  ok(await at(page) === 'pride', 'remembering did not open the chapter');
  await jump(page, 'when-arena'); await page.keyboard.press('ArrowRight'); await settle(page); ok(await at(page) === 'arena', 'a clue cannot be passed without answering');
  await jump(page, 'recall'); ok((await page.locator('.dates [aria-pressed=true]').allTextContents()).join().includes('A City That Showed Up'), 'the remembered chapter is not lit at the end');
  // the header always says where the reader is
  await jump(page, 'longer');
  const header = await page.locator('.bar').innerText();
  for (const word of ['What the City Leans On', '3 of 5', 'When the Lights Went Out', 'May to September']) ok(header.includes(word), `header: no "${word}"`);
  await jump(page, 'recall'); await page.getByRole('button', { name: 'Contents and settings' }).click();
  await page.locator('.contents h3 button', { hasText: 'Making Room' }).click(); await settle(page); ok(await at(page) === 'when-courts', 'a section cannot be reopened from the ending');
  // everything can be reached and used from the keyboard
  await jump(page, 'when-walk');
  await page.locator('.choices button').first().focus(); await page.keyboard.press('Enter'); await settle(page); ok(await at(page) === 'walk', 'keyboard: Enter on a clue');
  await page.close();
  // 200% zoom on a laptop is the same as half the width
  const zoom = await open('zoom', 640, 360, { hash: '#/hundred' });
  for (const p of await zoom.evaluate(inspect)) problems.push(`zoom hundred: ${p}`);
  await zoom.close();
};

/** The driver sometimes stalls between wheel events, and then one push rightly reads as two. Only unbroken pushes are judged. */
const wheeling = async () => {
  const page = await open('wheel', 1280, 720, { hash: '#/walk' });
  await page.mouse.move(60, 160);
  await page.evaluate(() => { window.turned = []; addEventListener('wheel', (e) => window.turned.push(e.timeStamp), { passive: true }); });
  let judged = 0;
  for (let round = 0; round < 12 && judged < 3; round++) {
    await jump(page, 'walk');
    await page.evaluate(() => { window.turned.length = 0; });
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(16); }
    const gap = await page.evaluate(() => Math.max(...window.turned.slice(1).map((t, i) => t - window.turned[i])));
    if (gap > 170) { await page.waitForTimeout(250); continue; }
    judged++;
    ok(await at(page) === 'when-sinulog', `one wheel push moved to ${await at(page)} (longest gap ${Math.round(gap)} ms)`);
    await page.waitForTimeout(300); await page.mouse.wheel(0, -120); await page.waitForTimeout(150); ok(await at(page) === 'walk', 'wheel back');
  }
  ok(judged === 3, `wheel: only ${judged} unbroken pushes in 12 tries`);
  await page.close();
};

const touching = async () => {
  const page = await open('touch', 390, 844, { hash: '#/when-courts' });
  await page.touchscreen.tap(300, 260); await settle(page); ok(await at(page) === 'courts', 'tap right');
  await page.touchscreen.tap(300, 600); await settle(page);
  ok(await at(page) === 'courts' && await page.locator('.lay-courts.open').count() === 1, 'the first tap past the question should show the answer');
  await page.touchscreen.tap(300, 600); await settle(page); ok(await at(page) === 'room', 'the second tap should move on');
  await page.touchscreen.tap(40, 500); await settle(page); ok(await at(page) === 'courts', 'tap left');
  const cdp = await page.context().newCDPSession(page);
  const swipe = async (x0, x1) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: 400 }] });
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / 6, y: 402 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await settle(page);
  };
  await swipe(320, 90); ok(await at(page) === 'room', `swipe left went to ${await at(page)}`);
  await swipe(90, 320); ok(await at(page) === 'courts', `swipe right went to ${await at(page)}`);
  await page.close();
};

const sounding = async () => {
  const init = () => {
    window.made = 0; window.started = 0;
    const Real = window.AudioContext;
    window.AudioContext = class extends Real { constructor(...a) { super(...a); window.made++; } };
    for (const N of [AudioBufferSourceNode, OscillatorNode]) { const start = N.prototype.start; N.prototype.start = function (...a) { window.started++; return start.apply(this, a); }; }
  };
  const page = await open('sound', 1280, 720, { init });
  await page.keyboard.press('ArrowRight'); await settle(page);
  ok(await page.evaluate(() => window.made) === 0, 'audio was created while sound was off');
  const inMenu = async (act) => { await page.getByRole('button', { name: 'Contents and settings' }).click(); const got = await act(page.getByRole('checkbox', { name: 'Sound' })); await page.keyboard.press('Escape'); return got; };
  await inMenu((c) => c.check()); await page.waitForTimeout(300);
  ok(await page.evaluate(() => window.started) > 0, 'turning sound on made no sound');
  for (const [from, steps, to] of [['pride', 3, 'after'], ['longer', 3, 'source']]) {
    await jump(page, from);
    const before = await page.evaluate(() => window.started);
    for (let i = 0; i < steps; i++) { await page.keyboard.press('ArrowRight'); await settle(page); }
    ok(await at(page) === to, `sound: expected ${to}`);
    ok(await page.evaluate(() => window.started) === before, `${to}: a silent chapter made a sound`);
    for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowRight'); await settle(page); }
    ok(await page.evaluate(() => window.started) > before, `no sound came back after ${to}`);
  }
  await page.reload(); ok(await inMenu((c) => c.isChecked()), 'the sound choice was not remembered');
  await page.close();
  // the sounds themselves, rendered offline: audible, never clipping, and over when they should be
  const dev = await createServer({ server: { port: 4392 }, logLevel: 'error' });
  await dev.listen();
  const bench = await browser.newPage();
  await bench.goto(dev.resolvedUrls.local[0]);
  const levels = await bench.evaluate(async () => {
    const { SOUNDS } = await import('/src/story/sound.ts');
    const out = {};
    for (const [name, make] of Object.entries(SOUNDS)) {
      const c = new OfflineAudioContext(1, 44100 * 6, 44100);
      make({ c, to: c.destination }, 0.01);
      const d = (await c.startRendering()).getChannelData(0);
      let peak = 0; let end = 0;
      d.forEach((v, i) => { peak = Math.max(peak, Math.abs(v)); if (Math.abs(v) > 0.002) end = i / 44100; });
      out[name] = [Number(peak.toFixed(3)), Number(end.toFixed(2))];
    }
    return out;
  });
  for (const [name, [peak, end]] of Object.entries(levels)) ok(peak > 0.02 && peak < 1 && end < 5, `sound ${name}: peak ${peak}, ends at ${end}s`);
  console.log('sound [peak, seconds]', JSON.stringify(levels));
  await bench.close(); await dev.close();
};

const motion = async () => {
  const still = await open('still', 1280, 720);
  for (const id of ['cover', 'part-2', 'turns', 'longer', 'when-walk', 'pride', 'walk', 'arena', 'hundred']) { await jump(still, id); ok(await still.evaluate(() => document.getAnimations().length) === 0, `reduced motion: ${id} still moves`); }
  await still.close();
  const page = await open('motion', 390, 844, { still: false });
  ok(await page.evaluate(() => document.getAnimations().length) > 0, 'the cover has no entrance');
  ok(await page.locator('.lay-cover .brand').isVisible(), 'the name is not there from the first frame');
  await page.waitForTimeout(2500); ok(await page.evaluate(() => getComputedStyle(document.querySelector('.lay-cover h1')).opacity) === '1', 'the question comes too late');
  // no blank screen between scenes: from the tap on, the old words or the new ones can be read
  for (const id of ['cover', 'walk', 'sinulog', 'when-courts', 'ceiling']) {
    await jump(page, id); await page.waitForTimeout(700);
    const faint = await page.evaluate(() => new Promise((done) => {
      const seen = () => Math.max(...[...document.querySelectorAll('.scene')].map((s) => { const h = s.querySelector('h1, h2'); return h ? Number(getComputedStyle(s).opacity) * Number(getComputedStyle(h).opacity) : 0; }));
      document.querySelector('.turn-on').click();
      const t0 = performance.now(); let gap = 0; let last = t0;
      const look = (now) => { if (seen() < 0.15) gap += now - last; last = now; if (now - t0 < 900) requestAnimationFrame(look); else done(gap); };
      requestAnimationFrame(look);
    }));
    ok(faint < 180, `${id}: nothing to read for ${Math.round(faint)} ms after a tap`);
    ok(await page.locator('.scene').count() === 1, `${id}: the old scene was not cleared away`);
  }

  for (const id of ['part-2', 'walk', 'sinulog', 'pride', 'longer', 'arena']) { await jump(page, id); await page.waitForTimeout(700); await page.screenshot({ path: `shots/motion-${id}.png` }); }
  // quick tapping must never lose its place or break
  await jump(page, 'cover');
  for (let i = 0; i < 12; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(40); }
  await page.waitForTimeout(300);
  ok(scenes.includes(await at(page)), 'quick tapping broke the story');
  await jump(page, 'pride');
  const slow = await page.evaluate(() => new Promise((done) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else done(n); }; f(); }));
  console.log('pride frames per second (headless)', slow);
  await page.getByRole('button', { name: 'Contents and settings' }).click(); await page.getByRole('checkbox', { name: 'Motion' }).uncheck(); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.getAnimations().length) === 0, 'the Motion switch leaves something moving');
  await page.close();
};

/** The section that opens with a warning, and the landfill's story, come to rest. Elsewhere a small movement may go on, and Pause stops all of it. */
const running = (page, endless = false) => page.evaluate((loops) => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.target?.closest('.story') && !a.effect.target.closest('.bar, .foot') && (!loops || a.effect.getTiming().iterations === Infinity)).map((a) => a.animationName ?? a.transitionProperty), endless);
const resting = () => Promise.all([...['part-2', 'binaliw', 'after'].map(async (id) => {
  const page = await open('rest', 390, 844, { still: false, hash: `#/${id}` });
  // read by hand: a typed address does not play
  await jump(page, 'cover'); await jump(page, id);
  await page.waitForTimeout(5300);
  const left = await running(page); ok(!left.length, `${id}: still moving after five seconds (${left})`);
  await page.close();
}), ...['sinulog', 'when-haze', 'light', 'when-courts', 'arena'].map(async (id) => {
  const page = await open('pause', 390, 844, { still: false, hash: `#/${id}` });
  // the bills have unrolled by two and a half seconds; the others go on moving
  await page.waitForTimeout(id === 'light' ? 1200 : 3000); ok((await running(page)).length > 0, `${id}: nothing is moving`);
  await page.getByRole('button', { name: 'Pause' }).click(); await page.waitForTimeout(300);
  const left = await running(page, true); ok(!left.length, `${id}: Pause leaves something moving (${left})`);
  await page.close();
})]);

const t0 = Date.now();
const sizes = [['small', 360, 640], ['phone', 390, 844], ['laptop', 1280, 680], ['desktop', 1440, 900], ['tablet', 820, 1180], ['small-tablet', 768, 1024], ['landscape', 844, 390], ['tall', 430, 932], ['wide', 1920, 1080]];
const jobs = [moving, enlarged, touching, sounding, motion, resting, ...sizes.map((s) => () => layout(s))];
await wheeling();
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) await job().catch((e) => problems.push(`${job.name || 'layout'} stopped: ${e.message.split('\n')[0]}`));
}));
console.log(`${Math.round((Date.now() - t0) / 1000)}s`);
console.log(problems.length ? problems.join('\n') : 'All checks passed');
await browser.close();
process.exit(problems.length ? 1 : 0);
