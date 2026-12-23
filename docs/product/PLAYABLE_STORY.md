# The playable story

23 December 2026. How the primary reference plays, what was wrong with ours as something to use, and how playback works now.

## The reference: 311 Wrapped, Williamsburg

Watched at phone size in a desktop browser.

- It draws the neighbourhood's outline while loading, then starts by itself. Cards stay 9 to 17 seconds.
- Each card says one thing. The headline comes first, and the drawing builds in the next 1 to 3.5 seconds: digits roll, dots land, months fill one by one. Then the card stands still to be read.
- One map runs through many cards and changes scale between them.
- A caption says what one mark stands for.
- The current progress segment fills as time passes. Pause sits in the header, and Space works it. Pausing stops the timer but not the drawing already moving.
- A guess nobody answers moves on by itself.

Not seen: the ending and replay card (its direct link went back to the start), and a real phone. We found no sound.

## The audit of ours

**Critical**

| Problem | Where | Why it matters | Now |
|---|---|---|---|
| Play was only a page-turner: everything appeared in the first two seconds, then the scene waited. | All scenes | Autoplay on static pages. | Words and drawing arrive in reading order; the drawing develops as it is explained. |
| Pausing stopped the timer only. | All scenes | A number kept counting after Pause. | One clock. Pause holds words, map, counter and timer, and resuming carries on from the same instant. |
| A guess had no waiting state. | Courts, ₱100 | The story could pass it by. | It waits, says so, shows the answer, and goes on. |
| On a phone held sideways, drawings were below the fold. | Pride, arena, strike, ceiling and others | Played, they ran out of sight. | Words and drawing side by side. |

**Important**

| Problem | Where | Now |
|---|---|---|
| Nothing said how to move or pause. | First scenes | The first scene gives the controls. |
| Space meant "next", unlike any player. | Keyboard | Space plays and pauses, arrows turn pages. |
| After a mouse click, Space pressed the same button again. | Footer | The button lets go after a click. Reached with Tab, it keeps the keyboard. |
| Progress did not show time. | Header | The current segment fills as the scene goes by. |
| The replay button was only an icon. | Ending | It says "Start over". |
| On small screens the last line could be missed while playing. | 320 to 844 wide | Past the middle, the scene moves down to the rest. |

**Polish**: header buttons touching the line above on wide screens; the "Sound is on" button on the cover; missing thousands separator in the ₱100 scene.

## How it works

- `site/src/story/clock.ts`: the story's time. `hold(reason)` stops it for the reader, an open panel or a hidden tab.
- `site/src/story/score.ts`: when each block of a scene arrives, and how long the scene stays. By hand everything comes in one quick run; played, it follows reading time.
- `site/src/story/scenes.tsx`: the order of scenes. `act` is the seconds a drawing needs, where 3 is not enough.
- `useActs` in `chapters/kit.tsx`: steps a scene through several things while playing (the four brownout days, the scale). The reader's own choice stops it.
- In CSS, a drawing starts from `--t` (its block), the map from `--map-t`, and both stretch by `--pace`.

Three states: by hand, playing, paused. Turning a page while paused leaves the story paused. A typed address never starts it. It stops at the ending, the year in eleven stories. Memory questions are optional and do not stop it; the two guesses do.

## Checks

`npm run check:visual` and `npm run check:journeys`, with `npm run preview -- --port 4333` running. The second starts, holds, resumes, answers and plays the story to its end.
