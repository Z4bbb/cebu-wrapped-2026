# Frontend implementation plan

**Status, 23 December 2026:** the four-chapter edition is built in [`site/`](../../site/): cover, 13 scenes (the last is
the closing), `/report` and `/sources`. The `/barangay/:psgc` profiles are still served but not linked from the story;
`chapters/Corner.tsx` is kept, unused, for a later edition. Content rules are in
[the story specifications](../research/M1_STORY_SPECIFICATIONS.md).

## Four-chapter edition: what changes

About 15 scenes in place of 23.

| Part | Scenes | Work |
|---|---|---|
| Cover | 1 | Remove the barangay finder; add the question and framing line |
| 1 Everything Cost More | 3 + takeaway | Move fuel, fares and poorest-30% food into a sheet |
| 2 The City That Kept Us Waiting | 3 | New title; map moves into a sheet; transit becomes one line |
| 3 A Difficult Year | 4 | New title; merge the two Binaliw and dengue pairs; new haze scene |
| 4 We Still Showed Up | 3 | Replace marathons and courts with Fiesta Senor, Sinulog and a short pickleball card |
| Closing | 1 | 2027 items, share image, sources |

- Remove chapter 5 from `App.tsx` and `pages/Sources.tsx`. Keep `/barangay/:psgc`, the data and the components, unlinked
  from the story.
- Remove running and court figures from the chapter 4 share image.
- Each chapter ends with its hand-over line from the specifications. No progress or share prompts in chapter 3.
- Update `tests/data.test.tsx` and `scripts/visual-check.mjs` with the scene list.

The sections below "Choice" are the original plan; the table above replaces its chapter list and build order.

## Design system

- **One scene, one screen, one idea.** Every scene fits 360x640 without scrolling inside it. Detail goes in a sheet.
- **Colour** (tokens in `site/src/styles.css`): ink `#221a22`, rice paper `#fbf3e3`, mango `#ffbe2e`, chili `#bf3319`,
  eggplant `#44215f`, leaf `#15503c`, and sea `#0d5c6e` held for the power and water chapter. Each scene takes one flat
  field. No gradients.
- **Comparison rule:** Cebu City is solid, the comparison is hollow or dashed, and both are named beside the mark.
- **Type:** Bricolage Grotesque, condensed 800, for headlines and figures; Figtree for everything else. Both self-hosted.
- **Motion:** entrance stagger, count-up, growing columns, dropping coins, the map drawing north to south, rising sheets.
  All of it hangs off `html.motion`, which is never set for reduced motion or the page view.
- **Visuals differ by story** (towers, coins, drawings, map). Dashboard charts are kept inside sheets.
- **Chapter 1:** all prices; food; vegetables; takeaway with share image. Fuel and fares are in a sheet.
- **Chapter 2:** grid alerts; dated brownouts with the barangay map in a sheet; water, with one line on transit.
- **Chapter 3:** Binaliw; where the trash went; haze; dengue. Quiet: no counting numbers or share image.
- **Chapter 4:** Walk with Jesus; pickleball courts (no tournament line or caveat on screen). **Closing:** framing line, what carries into 2027, share image.

### Adding a chapter

1. Put new numbers in `scripts/build_publication.py`, never in a component, and rebuild.
2. Write `site/src/chapters/<Name>.tsx` from `Scene` (with its `tone` and `sources`), `reveal()`, `CountUp` and `Sheet`.
   Keep it to about five scenes and give each story its own visual.
3. Wrap every sentence that interprets a number in `claim()`, so a data refresh cannot leave stale copy.
4. Add it in `App.tsx` and its metric ids in `pages/Sources.tsx`, then run `npm run build` and `npm run check:visual`.

## Choice

A static site in `site/`: **Vite, React, TypeScript**. Charts and the map are hand-written SVG using `d3-scale`,
`d3-shape` and `d3-geo`. No server, database, map tiles, chart library or analytics. This is a recommendation; a
different static framework would serve equally.

## Routes

| Route | Content |
|---|---|
| `/` | Story: cover, four chapters and a closing |
| `/barangay/:psgc` | Profile (also reachable from chapter 5) |
| `/report` | The same content as one scrolling, printable page |
| `/sources` | Methodology and register |

## Story mode

- Vertical scroll with snap on phones; arrow keys and tap zones on desktop; progress bar by chapter.
- No auto-advance. Readers set the pace.
- Each card has an info button: period, source, label, limitation.
- Respect `prefers-reduced-motion`; animation only where it reveals a comparison.
- Works at 360 px wide; charts re-lay out rather than shrink.

## Components

`StoryShell`, `Card`, `SourceLine`, `BigNumber`, `PairedBars`, `MonthLine`, `StackedBar`, `DotGroups`, `DateStrip`,
`BarangayMap`, `BarangayProfile`, `ShareCard`. Twelve is enough; add none without a card that needs it.

## Data flow

- Import `data/publication/*.json` and `barangays.geojson` at build time. Do not copy numbers into components.
- A `metric(id)` helper returns value, period, label and limitation from `metrics.csv`, and **fails the build** on an
  unknown ID. This keeps a number from appearing without its caveat.
- Every number in the specification is in the register.

## Share cards

Render the card's SVG to PNG in the browser. Each image carries the period, source and "6000 Wrapped". None for the
deaths chapter.

## Build order

1. Scaffold, `metric()` helper and its build check.
2. Chapter 1 end to end, including its share card. Review look and voice here.
3. Barangay map and profile.
4. Chapters 2, 4, 3.
5. Opening, closing, `/report`, `/sources`.
6. Accessibility pass (keyboard, screen reader, contrast) and real-phone check.

## Tests

Build fails on unknown metric IDs or a changed file checksum not rebuilt; a smoke test loads each route and all 80
profiles; a visual check at 360 px and 1440 px.

## Dependencies still open

| Dependency | Blocks | Who |
|---|---|---|
| PSA reuse terms | Publishing price charts | You |
| Accept ODbL for the barangay table, or drop hazard | Hazard block | You |
| December CPI (early January 2027) | Final full-year prices | PSA, then rerun scripts |
| Hosting and domain | Release | You |
| Fonts and illustration | Visual design | Design step |
| Link and figure recheck | Release | Before launch |
