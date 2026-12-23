import { BINALIW_CHAPTER, capital, HOW_MANY, STORIES } from '../story/chapters';
import { HEIGHT, shapes, WIDTH } from './cityShape';

export interface PosterSpec { draw: (c: CanvasRenderingContext2D) => void; alt: string; filename: string }

const W = 1080;
const H = 1350;
const PREDAWN = '#17233F';
const PALE = '#EDF1F6';
const MIST = '#9DACC6';
const LAMP = '#F5B649';
const SANS = '"Rubik Variable", Arial, sans-serif';
export const POSTER_SIZE = { width: W, height: H };
export const loadPosterFonts = () => Promise.all([document.fonts?.load(`650 100px ${SANS}`, 'Cebu 2026'), document.fonts?.load(`400 30px ${SANS}`, 'Cebu ñ')]);

const writer = (c: CanvasRenderingContext2D) => (value: string, x: number, y: number, size: number, color = PALE, weight = 650, family = SANS) => {
  c.font = `${weight} ${size}px ${family}`;
  c.letterSpacing = size > 40 ? `${-size * 0.025}px` : '0px';
  c.fillStyle = color;
  c.fillText(value, x, y);
};

function city(c: CanvasRenderingContext2D, x: number, y: number, height: number, land: string) {
  const scale = height / HEIGHT;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.lineWidth = 2 / scale;
  c.lineJoin = 'round';
  c.strokeStyle = PREDAWN;
  c.fillStyle = land;
  for (const s of shapes) { const tile = new Path2D(s.d); c.fill(tile); c.stroke(tile); }
  c.restore();
}

/** Binaliw is deliberately not on a share image, and the reader's lights are not added up. */
const ON_POSTER = STORIES.filter((s) => s.n !== BINALIW_CHAPTER);

export const yearPoster = (lit: number[], site: string): PosterSpec => ({
  draw: (c) => {
    const text = writer(c);
    c.fillStyle = PREDAWN;
    c.fillRect(0, 0, W, H);
    city(c, W - (WIDTH * 1150) / HEIGHT + 60, 120, 1150, '#1D2B4B');
    text('How much of 2026', 72, 150, 92);
    text('do you remember?', 72, 250, 92);
    ON_POSTER.forEach((s, i) => {
      const y = 368 + i * 90;
      const on = lit.includes(s.n);
      c.beginPath();
      c.arc(92, y - 14, on ? 17 : 9, 0, 7);
      c.fillStyle = on ? LAMP : 'rgb(147 161 176 / .7)';
      c.fill();
      text(s.when, 136, y - 22, 26, on ? LAMP : MIST, 550);
      text(s.title, 136, y + 20, 40, on ? PALE : MIST, on ? 650 : 500);
    });
    text('Cebu Wrapped 2026', 72, 1286, 34);
    text(site ? site.replace(/^https?:\/\/|\/$/g, '') : `${capital(HOW_MANY)} stories from Cebu`, 410, 1286, 27, MIST, 400);
  },
  alt: `Share image: How much of 2026 do you remember? ${ON_POSTER.filter((s) => lit.includes(s.n)).map((s) => s.title).join(', ') || 'No stories'} lit.`,
  filename: 'cebu-wrapped-2026.png',
});

/** 1200 x 630, for link previews. Saved to public/og.png by scripts/make-og.mjs. */
export function drawPreview(c: CanvasRenderingContext2D) {
  const text = writer(c);
  c.fillStyle = PREDAWN;
  c.fillRect(0, 0, 1200, 630);
  city(c, 1200 - (WIDTH * 570) / HEIGHT - 30, 30, 570, LAMP);
  text('How much', 64, 214, 90);
  text('of 2026 do you', 64, 312, 90);
  text('remember?', 64, 410, 90);
  text('Cebu Wrapped 2026', 68, 550, 36, LAMP);
}
