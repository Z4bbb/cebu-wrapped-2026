# Art direction

23 December 2026. Follows a study of the Williamsburg edition of 311 Wrapped, played through on a phone and a desktop size.
It replaces the "Direction" part of the [experience critique](EXPERIENCE_CRITIQUE.md), whose other findings stand.

## What the reference does well

- **It asks, then answers with the same picture.** The tiles you guess on turn over to show their counts, and the map fills with the answer.
- **Few colours, used again and again.** Five or six flat fields. No gradients, no texture, no scenery.
- **Graphics are objects or data:** a calendar page, a street sign, a clock, one dash per day. A caption says what each mark is.
- **One place, always there.** The neighbourhood outline returns on nearly every card.
- **One headline, one or two sentences.** The method is one tap away.

Not taken: its colours, typeface, icons, jokes, percentages under tiles, or cards that move on by themselves. No sound was found in it.

## What was wrong here

1. **Scenery.** Hills, a Capitol, a skyline, stage beams, glowing lamps. They filled space and said nothing about the stories.
2. **Twelve colours.** One for every story, so none meant anything. Two of them were gradients.
3. **The question and the answer were unrelated pictures.** "I remember this" led to a different drawing.
4. **A bouncing ball over a net drawn by eye.** The net, posts and court lines did not agree with each other.
5. **"What It Took" joined two stories with nothing in common:** board exams and market prices.
6. **Sound on every step.**

Later the same day, after the first pass still felt sharp and rigid:

7. **Every group was drawn with a line around it.** Square outlined buttons, hairline rules between rows, dashed boxes for what was missing.
8. **Graphics sat in a column,** cut off at its edge, instead of sharing the screen with the words.
9. **Slivers and square ends:** 80 thin triangles for Sinulog, square bars, thin angular map lines, a very wide typeface.

## The rules now

- **A picture is the answer, unfinished.** The walk's street before the walkers; the parade before its flag; the hall before the crowd; the city
  before the power goes. Where no such picture exists, one plain object from the story: a missing jeepney, empty school chairs, a court,
  an answer sheet. Nothing else is drawn.
- **Seven fields of colour, each in three strengths** (`styles.css`). Night; amber for the street and market by day; white for the crowd and the
  results list; sea; court green; haze; and a gray kept for Binaliw and its section. Each field has two quieter shades of itself. *Land* is ground
  at rest: the map, the floor of a court. *Tile* is a place kept empty, or something to press. Full colour is what is there. So a jeepney that did
  not run, a hundred pesos that did not come home and a story not remembered are drawn the same way everywhere.
- **Nothing is outlined.** No boxes, rules or dashes. Space separates. A line on screen is a line in the world: a road, a net, a wire.
- **Soft at the source.** One typeface, Rubik, whose own corners are rounded; strokes with round ends and joins; barangay corners eased by about
  60 metres. Controls are pills. Content is never put in a rounded card.
- **One city, under everything it belongs to.** The map runs on beneath the words and off the screen, and flies from one place to the next.
- **A question stands where its answer will.** Pennants hang overhead, the march crosses the road, the hall sits in the round, the map stays put.
  The other four put words beside one object.
- **Two real guesses, each answered on its own picture.** The courts: the count runs past the reader's guess while the marks land on the
  map. The rice: the heap shrinks and the needle turns. Both can be skipped, and the answer still shows. No score.
- **Three honest replies to a memory:** I remember, I'd forgotten, News to me. The next scene says so once; the last ones keep it.
- **Eight sounds, eight moments.** The dark before the walk, the power going, each guess answered, the full hall, a memory lit, the last bell, and
  sound being switched on. Nothing on "next" or menus. None for Binaliw or the smoke.
- **Movement shows a quantity or a change of place.** A new colour arrives on a wide curve in three quarters of a second while the old words fade and
  the map flies on. Two easings for everything. Nothing bounces, floats or loops.

## The court

`chapters/court.ts` computes every court on the site: the one behind the question, the floor plan, and the one that holds the four questions. It takes the regulation measurements in feet (20 by 44; kitchen lines 7 from the
net; centre lines from kitchen to baseline only; net 22 wide, 36 inches high at the posts and 34 in the middle) and projects every point through one
camera. Net cords are half a foot apart. The two halves cannot disagree. Seen from above, only the
sidelines cross the net. Tests hold both.

Text never goes inside the court: it stretched the boxes until the lines were wrong. The boxes carry one word each, and the text sits below.

## The sections

"What It Took" is gone. Cebu at the Top stands alone; a section of one story has no introduction screen. What Home Cost lost its
"Any market day" opening and is the fifth story of What the City Leans On, where it opens on the guess about rice.

## How each figure is drawn, and why

| Scene | Before | Now |
| --- | --- | --- |
| Sinulog | 80 thin triangles on two strings | Two ribbons on one clock, one stripe per group; last year in its field's quiet shade |
| Afterwards | Two bars, one hollow | The city's own shape beside the road, both to one scale of kilometres |
| Two accounts | Dashed outlines of jeepneys | Ten jeepneys; the missing ones fall into shadow |
| A day's pay | Notes beside dashed boxes | Fifteen places both times, so the thirteen missing notes are seen |
| Longer | Black pieces cut from amber strips up to 3 hours | The length of each outage and nothing else |
| The number (haze) | A ruler with ticks | One track that ends where an emergency begins |
| Cover | A yellow slab of a map on navy | The city before dawn: its edge is drawn, then its real streets light from Fuente Osmeña outward. Yellow is kept for the year and the lights |
| What climbed | Nine bars that hid direction | Nine bars from one line of no change: right is dearer, left is cheaper, and length is the change |
| Courts | Lines only | Floor, tinted kitchen, lines and net, from one set of measurements |
| The ceiling | A grid of 127 outlined boxes | 127 tiles on the hall's curve, the same hall as the scene before |
| First places | Fifteen ruled rows | Rows without rules; a month is written once |

Kept, and only softened: the walk, the brownout map, the Pride flag and marchers, the scale, the light bill, the hall.
