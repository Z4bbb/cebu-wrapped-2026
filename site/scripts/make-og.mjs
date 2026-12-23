// Draws public/og.png (1200x630), the picture shown when the site is shared, with the same code as the poster.
// Usage: npm run og   Run it again when the cover line or the city shape changes.
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const server = await createServer({ server: { port: 4391 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const page = await browser.newPage();
await page.goto(server.resolvedUrls.local[0]);
const data = await page.evaluate(async () => {
  await Promise.all(['650 40px "Rubik Variable"'].map((f) => document.fonts.load(f, 'Cebu 2026')));
  const { drawPreview } = await import('/src/components/posterDraw.ts');
  const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
  drawPreview(canvas.getContext('2d'));
  return canvas.toDataURL('image/png').split(',')[1];
});
writeFileSync('public/og.png', Buffer.from(data, 'base64'));
await browser.close();
await server.close();
process.exit(0);
