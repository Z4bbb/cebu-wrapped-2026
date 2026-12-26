import { useEffect, useRef, useState } from 'react';
import { loadPosterFonts, POSTER_SIZE, type PosterSpec } from './posterDraw';

/** The image made for sharing: one finding, its comparison, its period and its source. */
export function SharePoster({ spec }: { spec: PosterSpec }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let live = true;
    const paint = () => {
      const c = canvas.current?.getContext('2d');
      if (live && c) spec.draw(c);
    };
    paint();
    // repaint once the web fonts have arrived, or the image keeps the fallback
    loadPosterFonts().then(paint);
    return () => { live = false; };
  }, [spec]);

  // a phone has one button, to save the picture; a wide screen can send it too, where the browser knows how
  const [shares] = useState(() => { try { return Boolean(navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })); } catch { return false; } });

  const file = () =>
    new Promise<File>((resolve, reject) =>
      canvas.current?.toBlob((b) => (b ? resolve(new File([b], spec.filename, { type: 'image/png' })) : reject(new Error('no image'))), 'image/png'));

  const save = async () => {
    const f = await file();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setStatus('Image saved.');
  };

  const send = async () => {
    try {
      const f = await file();
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: 'Cebu Wrapped 2026' });
      else await save();
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setStatus('Sharing did not work here. Use Save image instead.');
    }
  };

  return (
    <div className="poster">
      <canvas ref={canvas} width={POSTER_SIZE.width} height={POSTER_SIZE.height} role="img" aria-label={spec.alt} />
      <div className="actions">
        {shares && <button type="button" className="button solid send" onClick={send}>Send it</button>}
        <button type="button" className={shares ? 'button also' : 'button solid'} onClick={save}>Save image</button>
      </div>
      <p className="status" role="status">{status}</p>
    </div>
  );
}
