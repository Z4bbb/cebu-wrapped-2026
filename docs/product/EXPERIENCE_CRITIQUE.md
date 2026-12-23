# Experience critique and design direction

23 December 2026. Made by walking all 39 taps on a phone and a desktop size with motion on, filming eight transitions frame by frame,
and profiling the cover. The stories, figures and order are not in question here.

## What was wrong, worst first

1. **The cover opened on an empty dark screen.** Nothing showed until the script had run, and then every line waited for its turn to fade in.
   The automated check never saw it, because it turned motion off. (The 1.5 to 3 seconds first measured was mostly the test browser starting up.)
2. **Every tap went blank.** The old scene vanished at once and an empty field stood for 0.2 to 0.4 seconds. Thirty-eight times.
3. **Ten screens were the same screen.** Each memory question was a date and a line on an empty field. They are the heart of the idea and
   were its dullest moments.
4. **One layout.** Words on the left at one size, a picture on the right. The year's biggest numbers were set at headline size.
5. **Timid on a desktop.** Type and pictures stopped growing; half of several screens was unused.
6. **Colour did less than it promised.** Sinulog, Pride and the market shared one pale gray. Three different nights shared one navy.
   Haze looked like beige paper.
7. **The ending let go.** The reader lit stories, then the last scene ignored them.
8. **Sound was hard to find on a phone** (one small icon), the same paper sound played on every tap, and no scene had a place.
9. **Weak feedback.** A guess about the courts was never mentioned again. The scale moved, but did not say what changed.
10. **On phones**, the memory buttons floated mid-screen, away from the thumb.

What held up: the voice, the plain treatment of Binaliw, the map, the scale, the jeepneys, keyboard and touch control, and sources one tap away.

## Direction

**Superseded the same day by [ART_DIRECTION.md](ART_DIRECTION.md):** the colours, the drawings, most of the sounds and the section arrivals
described below were replaced.

- **The hour is the colour.** Each story takes one hour of a day, and no two neighbours share a field: before dawn, a blue morning, white
  noon, overcast, a blackout night, smoke, a bright court, a hall by the sea, late gold, the market before supper.
- **One voice, three volumes.** Archivo, wide and heavy, for dates and the one number that matters in a scene. Archivo for headlines.
  Source Serif for telling. A scene has at most one giant.
- **A clue is a picture.** Each memory question gets its own drawing of the thing half remembered. They are drawn, not photographed: we have no
  rights to press photographs, and the drawings claim nothing about real places.
- **Motion says something or stays out.** Light sweeps in the direction of travel. Doors open on Making Room. Windows go out one at a time.
  Nothing moves in Binaliw.
- **Sound is a place, not a click.** Crickets, a power hum that stops, a hall, a bell. Silence for Binaliw and the smoke.
- **The end answers the reader.** The stories they lit are the lanterns outside the cathedral.
- **Phone first.** Answers sit at the thumb. The picture and the words have separate room.

## What changed

- **Opening.** The question is in the page itself, before any script. The city then lights from north to south, once.
- **Handover.** The old scene stays until the new one covers it. Colour sweeps in the direction of travel. Each section arrives its own way: a rising
  horizon, a plain fade, parting doors, a lamp.
- **Ten drawings** for the ten memory questions (`chapters/clues.tsx`), one for the smoke, one for the ending. Each moves once and rests within five seconds.
- **Twelve fields of colour** in `styles.css`, one per hour, with the browser's own bar matching.
- **Giant numbers** (`Giant` in `kit.tsx`) sized to their column by container width.
- **New compositions:** the arena crowd curves under centred words, the ceiling panels are overhead, the brownout kinds share one time scale.
- **Answers respond:** the guess about the courts is repeated, the scale says how many grams less or more and shows a heap for each year.
- **Sound:** a button on the cover, eight new sounds, each fading when the reader leaves or hides the tab.
- **Sizes:** a phone on its side puts words and picture side by side; upright tablets and very large screens scale everything up.
- **Found by testing in WebKit:** the barangay list was white on white, and the page could be left scrolled sideways.
- **Slow phones:** crowds animate in waves, not one figure at a time (201 separate animations became 16).
