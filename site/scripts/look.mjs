// Quick look: node scripts/look.mjs <outdir> <WxH,...> <scene,...> [ms]  screenshots of the built site, four pages at a time.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
const [out, sizes, only, wait = '0'] = process.argv.slice(2);
const server = await preview({ preview: { port: 4320 + Math.floor(Math.random() * 60) }, logLevel: 'silent' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'msedge' });
mkdirSync(out, { recursive: true });
const jobs = sizes.split(',').flatMap((size) => only.split(',').map((id) => [size, id]));
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [size, id] = job;
    const [width, height] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 800, hasTouch: width < 800, reducedMotion: wait === '0' ? 'reduce' : 'no-preference' });
    page.on('pageerror', (e) => console.log(size, id, e.message));
    page.on('console', (m) => m.type() === 'error' && console.log(size, id, m.text()));
    await page.goto(`${url}#/${id.replace('+', '')}`);
    if (id.endsWith('+')) await page.locator('.choices button').first().click();
    await page.waitForTimeout(Number(wait) || 450);
    await page.screenshot({ path: `${out}/${size}-${id.replace('+', '-open')}.png` });
    const fit = await page.evaluate(() => { const s = document.querySelector('.stage'); return s.scrollHeight - s.clientHeight; });
    if (fit > 1) console.log(size, id, `overflows ${fit}px`);
    await page.close();
  }
}));
await browser.close();
process.exit(0);
