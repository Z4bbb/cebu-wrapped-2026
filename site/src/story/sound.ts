/**
 * The sound of Cebu Wrapped, made in the browser with Web Audio: no files, no downloads, no recordings.
 * Off until the reader turns it on.
 */
const KEY = 'cebu-wrapped-sound';
type Out = { c: BaseAudioContext; to: AudioNode };

let live: AudioContext | null = null;
let master: GainNode | null = null;
let on = false;
try { on = localStorage.getItem(KEY) === 'on'; } catch { /* private mode: stays off */ }

export const soundOn = () => on;
export function setSound(next: boolean) {
  on = next;
  try { localStorage.setItem(KEY, next ? 'on' : 'off'); } catch { /* not remembered */ }
  if (next) play('tap');
  else if (live) void live.suspend();
}
// a tab in the background keeps quiet
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

function noise({ c, to }: Out, at: number, seconds: number, from: number, sweep: number, level: number) {
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(from, at);
  band.frequency.exponentialRampToValueAtTime(sweep, at + seconds);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + seconds * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  src.connect(band).connect(gain).connect(to);
  src.start(at);
}

function tone({ c, to }: Out, at: number, hz: number, seconds: number, level: number, end = hz) {
  const osc = c.createOscillator();
  osc.frequency.setValueAtTime(hz, at);
  if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, at + seconds);
  const gain = c.createGain();
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain).connect(to);
  osc.start(at);
  osc.stop(at + seconds);
}

/** The scenes' own sounds. Seven, each for one moment: the dark before the walk, the power going, a guess answered (two), a full hall, a memory lit, and sound itself coming on. Nothing celebrates; Binaliw and the smoke have none. */
export const SOUNDS = {
  /** crickets, before the walk */
  crickets: (o: Out, t: number) => { for (const [start, hz, level] of [[0, 4300, 0.03], [0.35, 3900, 0.018]]) for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) tone(o, t + start + c * 0.72 + i * 0.055, hz, 0.045, level, hz * 0.98); },
  /** a transformer's hum, and then not */
  hum: ({ c, to }: Out, t: number) => {
    for (const [hz, level] of [[120, 0.13], [240, 0.06], [360, 0.03]]) {
      const osc = c.createOscillator();
      osc.frequency.value = hz;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.3);
      gain.gain.setValueAtTime(level, t + 1.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.56);
      osc.connect(gain).connect(to);
      osc.start(t);
      osc.stop(t + 1.6);
    }
    noise({ c, to }, t + 1.5, 0.03, 1800, 900, 0.2);
  },
  /** a big room before anyone plays: low air, and a sea outside */
  hall: (o: Out, t: number) => { noise(o, t, 2.4, 140, 260, 0.2); noise(o, t + 0.6, 2.2, 700, 380, 0.05); },
  /** a knuckle on wood, for buttons */
  tap: (o: Out, t: number) => { tone(o, t, 420, 0.06, 0.25, 210); noise(o, t, 0.02, 1800, 1200, 0.08); },
  /** a pull-chain lamp */
  lamp: (o: Out, t: number) => { noise(o, t, 0.02, 3200, 2400, 0.2); noise(o, t + 0.07, 0.03, 2000, 1500, 0.16); },
  /** a plastic ball coming to rest */
  ball: (o: Out, t: number) => { let at = t; for (let i = 0; i < 6; i++) { tone(o, at, 980, 0.05, 0.22 * 0.72 ** i, 640); noise(o, at, 0.02, 2600, 1800, 0.12 * 0.72 ** i); at += 0.42 * 0.68 ** i; } },
  /** a pan of the market scale, settling */
  settle: (o: Out, t: number) => { tone(o, t, 310, 0.12, 0.2, 260); tone(o, t + 0.16, 305, 0.1, 0.1, 270); tone(o, t + 0.29, 300, 0.09, 0.05, 280); },
} satisfies Record<string, (o: Out, t: number) => void>;
export type Sound = keyof typeof SOUNDS;

/** The sound a scene is making. Leaving the scene fades it, so sounds never pile up. */
let playing: GainNode | null = null;
export function hush() {
  if (!live || !playing) return;
  playing.gain.setTargetAtTime(0, live.currentTime, 0.05);
  playing = null;
}
function start(name: Sound) {
  const small = name === 'tap' || name === 'lamp';
  if (!small) hush();
  const own = live!.createGain();
  own.connect(master!);
  if (!small) playing = own;
  SOUNDS[name]({ c: live!, to: own }, live!.currentTime + 0.005);
}

/** Never waits, never throws: a scene must not depend on its sound. */
export function play(name: Sound) {
  if (!on || typeof AudioContext === 'undefined') return;
  try {
    if (!live) {
      live = new AudioContext();
      master = live.createGain();
      master.gain.value = 0.6;
      master.connect(live.destination);
    }
    const { currentTime } = live;
    if (live.state === 'running') start(name);
    // browsers hold audio until the reader has touched the page; play it if that happens at once, otherwise let it go
    else void live.resume().then(() => { if (live!.currentTime - currentTime < 0.3) start(name); }).catch(() => {});
  } catch { /* no audio device */ }
}
