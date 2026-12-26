/**
 * How smoothly the pages turn on a slow phone: every scene in turn, with the processor slowed four times, on a phone-sized screen.
 * Needs the preview server on 4333. node scripts/smooth-check.mjs [slowdown] [address, to compare another build]
 * Prints, for each turn, the longest wait between two frames and how many waits were over 50 ms, in the 1.4 seconds after it.
 */
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto(`${process.argv[3] ?? 'http://localhost:4333'}/#/when-walk`); await p.waitForTimeout(1500);
const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.argv[2] ?? 4) });
const out = [];
for (let i = 0; i < 34; i++) {
  const r = await p.evaluate(() => new Promise((done) => {
    const from = location.hash.slice(2); const gaps = []; const t0 = performance.now(); let was = t0;
    document.querySelector('.turn-on').click();
    const look = (t) => { gaps.push(t - was); was = t; if (t - t0 < 1400) requestAnimationFrame(look); else done([from, location.hash.slice(2), Math.round(Math.max(...gaps)), gaps.filter((g) => g > 50).length, gaps.length]); };
    requestAnimationFrame(look);
  }));
  out.push(r); if (r[1] === 'recall') break;
}
await b.close();
for (const [from, to, worst, late, n] of out) console.log(`${from} > ${to}`.padEnd(30), `longest ${String(worst).padStart(4)} ms`, `late ${String(late).padStart(2)}`, `frames ${n}`);
console.log('all: longest', Math.max(...out.map((r) => r[2])), 'ms, late frames', out.reduce((n, r) => n + r[3], 0));
