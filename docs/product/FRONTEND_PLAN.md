# Frontend: how the site is built

**Status, 23 December 2026:** Cebu Wrapped 2026, eleven stories in four sections, is built in [`site/`](../../site/). It replaces an 18-scene
version (`docs/archive/`) and, before it, a scroll edition,
kept as [`archive/site-scroll-edition-2026-12-23.zip`](archive/); earlier versions of the documents are in
`archive/docs-before-rebuild/`. The order and limits of the
story are in the [editorial direction](EDITORIAL_DIRECTION.md).

A static site: Vite, React, TypeScript, hand-written SVG and canvas. No server, map tiles, chart library, analytics or
audio files.

## Where things are (`site/src`)

| Part | File |
|---|---|
| Sections, titles, dates, clues, colours | `story/chapters.ts` |
| Order of scenes and their sources | `story/scenes.tsx` |
| Shell: tap, swipe, wheel, keys, header, dialogs | `story/Story.tsx` |
| The one section introduction (it warns that people died) | `chapters/Part.tsx` |
| The one map behind the story | `story/CityLayer.tsx` |
| Pictures for the questions | `chapters/clues.tsx` |
| Sound | `story/sound.ts` |
| Scene content | `chapters/*.tsx` |
| Page view, sources, barangay profiles | `pages/` |
| Poster and share picture | `components/posterDraw.ts` |

Scenes know whether they are in the story or on the page through `story/context.ts`, so both show the same content.

## Routes

`#/<scene>` (every scene has a link), `#/report` (one printable page), `#/other` (short entries outside the story, in `pages/Other.tsx`), `#/sources`, `#/barangay/:psgc` (served, not linked
from the story).

## Rules

- **Where the reader is:** the bar names the section and the place in it, then the story and its date, at every size. Contents is grouped the
  same way and marks stories already read. A date is an event, a period or "Throughout 2026", never a month picked for a year-long story.
- **Movement:** right side or swipe left goes on, left side or swipe right goes back; also arrow keys and wheel. On a swipe the words go with the finger, and come back if it is let go early. Two fingers zoom, and the story waits while the page is zoomed. A jump from the contents or the line at the top can be undone with the browser's Back. The story plays by itself at reading pace,
  except with reduced motion; holding, Space or the pause button stops it, and a guess gives its answer after ten seconds (see `PLAYABLE_STORY.md`). Taps on the map, buttons and lists never move the story. A scene marked `quiz` holds
  the first "next" to show its answer. On a screen too short for a scene, "next" shows the rest first.
- **Colour, drawings, sound:** see [ART_DIRECTION.md](ART_DIRECTION.md). Seven flat fields, one accent each. The Pride flag and the Sinulog pennants are the exceptions.
- **Type:** Rubik throughout. It has no peso sign, so that one character comes from Archivo. See [Art direction](ART_DIRECTION.md).
- **Map:** flies to whichever element carries `data-slot`; without one it stays as a faint shape. Add places only from
  `data/publication/places.json`.
- **Motion:** all of it hangs off `html.motion`, absent for reduced motion, the Motion switch and the page view. The scene being left stays until the next covers it; drawings move once and rest within five seconds. Scenes marked `quiet` only fade.
- **Sound:** made in the browser, off until switched on, remembered on the device. A scene's sound fades when the reader leaves it. Scenes marked `silent` (Binaliw, its section's introduction and the haze) make none.
- **Comparisons:** Cebu City solid, the comparison hollow, both named.

## Adding or changing a scene

1. Put numbers in `scripts/build_publication.py`, never in a component, and rebuild.
2. Write the scene, wrap each sentence that interprets a number in `claim()`, and add it to `SCENES` with its metric ids.
3. Run `npm run build`, then `npm run check:visual`. `scripts/look.mjs` takes quick screenshots of chosen scenes.

## Publishing

Set `VITE_SITE_URL` when building so the share picture and address are absolute; no address is written in the code. Run
`npm run og` if the cover line, year or map changes. The share image prints that address when it is set.
