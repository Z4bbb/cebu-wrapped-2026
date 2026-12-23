# 6000 Wrapped: design and story audit

23 December 2026. Assessment only: no frontend code, data or research file was changed.

**Since then:** the owner accepted the three decisions below and the rebuild was done the same day. "Ours" in this audit is the
earlier scroll edition, kept in `archive/`. For the current site see [FRONTEND_PLAN.md](FRONTEND_PLAN.md).

**How to read this.** Statements are marked **[O]** direct observation, **[I]** interpretation, **[R]** recommendation.
Unmarked table cells follow their column heading.

**How it was tested**

- **Reference:** all 17 Williamsburg cards at 1440x900 and 390x844. Also the home page, the report view, the info panel,
  reduced motion, and three more neighborhoods: Bushwick (West), Astoria (Central) and Gravesend (East)-Homecrest.
- **Ours:** a fresh build of the current source, all 15 scenes at the same two sizes. Also the main sheets, both share
  images, keyboard, wheel, swipe, deep links and the report view.
- **Limits:** Microsoft Edge with emulated phones and simulated swipes. No real phone, Safari or screen reader was used,
  and the phone share menu was not tested on either site.

---

## 1. Executive assessment

**The foundation is good. The experience is not yet memorable.** The evidence is careful, the palette has a real idea
behind it, and every scene fits one screen. But it still feels like a well-designed slide deck, and it ends weakly.

Five problems matter most:

1. **"We still showed up" is not supported by the order of events.** The headline event of chapter 4, the Walk with
   Jesus, began about 4:20 a.m. on 8 January. The Binaliw landfill collapsed shortly before 5 p.m. **the same day**. The
   walk came before the collapse, the brownouts and most of the price rises, so "still" is wrong as told. Both scenes
   show the date, and nothing acknowledges it.
2. **The strongest material is hidden or unused.** Food rose 12.4% for the poorest 30% of households: in a sheet.
   Electricity rose 20.5%, against 11.9% nationally: validated, and not on the site at all. The map of barangays named in
   a brownout schedule: in a sheet.
3. **Nothing asks the reader to take part.** The reference has a guess, a place that is yours and a result to send. We
   have buttons that open more text.
4. **The scenes do not connect.** Each is a separate slide that scrolls past. The reference keeps one map alive behind
   most of its cards, and it moves between them.
5. **Moving through it is unreliable.** Small scrolls bounce back, tapping does nothing, and links to a scene do not work.

**Recommendation:** cut from 15 scenes to 13, make Cebu City's own map the thread through the whole story, add one
guess, put the hidden findings on screen, and rebuild the ending around what the dates support.

**One correction to the brief.** 311 Wrapped is **not scroll-based** [O]. It is a tap-through story, like Instagram
Stories. Wheel scrolling did nothing in our test. Adding scroll effects would move us away from what you like about it.

---

## 2. Reference website analysis

![All 17 reference cards on a phone](audit-assets/01-reference-17-cards-phone.jpg)

### What it is [O]

- 17 cards for Williamsburg: intro, volume, guess, your #1, your day, your year, hotspot, turf wars, report card,
  lowlights, quiet wins, only here, personality, twins, rats, subway, summary.
- Cards advance by themselves after about 9 seconds. The guess card waited about 17.
- Tap right for next, left for back, hold to pause. Arrow keys work, and there are pause, info and close buttons.
- Each card has its own link (`#rats` opened the rats card).
- With reduced motion on, it did not auto-advance, nothing was animating, and a play button was shown.

### Reusable system or local content? [O]

| Same on all four neighborhoods | Changes by neighborhood |
|---|---|
| Card order, layouts, chrome, final poster | Numbers, map shape, dates |
| Joke templates ("That building has 311 on speed dial") | Some local lines (Brooklyn Brewery, House of Yes) |
| Guess, twins and personality mechanics | Result: Party Wall or Circling the Block |

Astoria had an 18th card, on how people report. The card set adapts to the data.

### Why it works

| Device | Observation [O] | Why it matters [I] |
|---|---|---|
| Living map | One map sits behind most cards. It zooms, recolours and drops pins | Cards feel like one place, not 17 slides |
| Diagonal wipe | The new colour sweeps across, then content arrives | A page turn with character |
| One motion per idea | Digits roll like an odometer, a grade is stamped, a train crosses the station card, the poster prints out | The motion explains the content |
| Objects, not charts | Street sign, calendar page, clock, subway sign | Understood before it is read |
| Guess, then reveal | Three tiles flip to show counts and "Not quite: it was Illegal Parking" | The reader has a stake in the answer |
| A result | "Party Wall" on a poster with a link | Something to send that is about *you* |

![A reference transition, then the map flying in on the hotspot card](audit-assets/05-reference-transition-and-map-flight.jpg)

### What not to copy

- **Jokes.** Its tone suits noise complaints. Ours includes 36 deaths. [I]
- **No arc.** The cards are a list of facts. Four chapters is a real advantage for us. [I]
- **Template slips.** "Special projects inspection team (spit)" and a top complaint called "General" read as raw
  database labels. An "evil twin" shares Williamsburg's #1. [O]
- **Desktop.** Content stays in a phone-width column. Our two-column spread is a better start. [O/I]
  See [desktop cards](audit-assets/04-reference-cards-desktop.jpg).
- **Auto-advance.** It hurries readers. Our stated decision against it is right. [I]

---

## 3. Current implementation assessment

![Our 15 scenes on a phone](audit-assets/02-ours-15-scenes-phone.jpg)

### Working well: keep [O]

- Every scene fits one screen at both sizes, with no console errors.
- Every number comes from the register, and `claim()` stops the build if copy becomes untrue.
- Reduced motion, a plain page view and a full source register all exist.
- Chapter 3 is quiet: no counters and no share prompt.
- The vegetables scene and the peso coins are the most distinctive visuals we have.

### Faults found in testing [O]

| Fault | Evidence | Where |
|---|---|---|
| Small scrolls bounce back | Five wheel notches, or a simulated 300 px swipe on an 844 px screen, returned to the cover; 500 px moved on | `scroll-snap-type: y mandatory`, `styles.css` |
| Tapping the screen does nothing | Tap on empty space: no movement | `StoryShell.tsx` |
| Links to a scene fail | A fresh visit to `/#binaliw` opened the cover | `App.tsx`, `StoryShell.tsx` |
| The cover map looks clickable but is not | Pointer cursor and hover fill; a tap selects nothing | `Cover.tsx`, `CityMap.tsx` |
| Numbers are squashed during the price animation | The figure sits inside the column being stretched | `.tower` in `styles.css` |
| "Not a full year yet" appears before its heading | The chip is not part of the staggered entrance | `CostOfLiving.tsx` |
| No social preview | No Open Graph or Twitter tags, so a shared link has no image | `index.html` |
| Progress targets are tiny | 19x16 px each on a phone | `.progress button` |
| "Send it" can save instead of send | Where sharing is unavailable, it downloads and says "Image saved." | `SharePoster.tsx` |
| A required limit is missing on screen | The spec says to state that the water district is wider than the city; it is only in the sources panel | `Waiting.tsx` |

![Our transition: the scene scrolls in and the digits stretch with the column](audit-assets/06-ours-transition.jpg)

---

## 4. Visual design critique

### Color

- **[O]** Seven named flat colours, one per scene: ink, rice paper, mango, chili, eggplant, leaf, sea.
- **[I]** The palette is warm and local. It is our best identity asset, and it does not look like the reference's navy,
  yellow, aqua and coral.
- **[I]** But colour carries no meaning. Paper appears four times across three chapters, and mango opens both "prices" and
  "we showed up". A reader cannot learn what a colour stands for.
- **[I]** Chapter 3 alternates ink and paper, so grief, trash, haze and dengue flicker between black and cream.
- **[O]** Text contrast is sound: every main text pairing we measured is 4.5:1 or better. Chili on mango is 3.4:1, fine only
  for very large figures. Chili on sea is 1.3:1, so the red-alert squares rely on their cream borders.
- **[R]** Give each chapter one colour family: mango and eggplant for prices, sea and ink for waiting, ink only for the
  difficult year, chili and mango for showing up.

### Typography

- **[O]** Bricolage Grotesque condensed for display, Figtree for text. On a phone, 12 of the 14 scenes after the cover use
  the same 41 px headline.
- **[I]** The typeface is distinctive but the scale is timid. Headline and number compete at similar weight. The reference
  lets one thing fill the width.
- **[I]** The headlines that work are plain and concrete: "Then there were the vegetables", "Then the lights went out in
  turns". The ones that fail are labels: "Dengue took lives too", "Pickleball has plenty of places to play".
- **[R]** One hero per scene, either the number or the sentence, at about twice the current headline size.
- **[R]** Raise the cover credit from about 11 px to 12 px or more.

### Layout and composition

![Our 15 scenes on desktop](audit-assets/03-ours-15-scenes-desktop.jpg)

- **[O]** On desktop, almost every scene is the same: text left, visual right, centred vertically.
- **[I]** Trash, haze, dengue and pickleball look unfinished. The space around them is leftover, not deliberate.
- **[I]** It reads as a presentation, neither dashboard nor publication. The pill buttons add to that: they are the most
  repeated element and look like app controls.
- **[R]** Let the visual fill the screen and set type over it. Vary the composition: full map, full number, full object.

### The cover

- **[O]** It shows "Your 2026 in Cebu City", a question, the four-line summary, a disclaimer and a decorative map.
- **[O]** "6000 Wrapped" is only a small label in the header, and nothing in the site explains that 6000 is the postal code.
- **[O]** "Your 2026 in" is the reference's own opening line.
- **[I]** The summary gives the whole story away before the first scene, then the closing repeats it.
- **[R]** Lead with **6000**, huge. Then: "Cebu City's postal code. This is its 2026." Then one hook, such as: "One day in
  January began with a procession and ended with a disaster." Save the four lines for the end.

---

## 5. Editorial and storyline critique

### Does the story work?

- **[I]** The framing is strong. It is short, honest and human, and better than anything in the reference.
- **[I]** The chapters do not yet earn it. Chapter 1 is solid, 2 is diluted, 3 is a list, 4 is one January event plus a
  directory count.

### The 8 January problem

| When | What | Status in our records |
|---|---|---|
| 8 Jan, about 4:20 a.m. | Walk with Jesus, estimated 240,000 | `FIE-01`; time in the saved Cebu Daily News report |
| 8 Jan, shortly before 5 p.m. | Binaliw landfill collapses; 36 die | `BIN-01`; time in the saved CDN 30-day report |
| 17 Jan | Solemn procession, estimated 1.9 million | `FIE-03`, currently in a sheet |
| 18 Jan | Last missing person reported found | `lost.json` |

- **[O]** The specification notes the shared date and says "The story does not connect the two."
- **[I]** That caution was meant kindly, but silence is riskier. Residents will notice, and chapter 4 then looks careless.
- **[I]** Stated plainly, this is the most affecting fact in the project.
- **[R]** State the sequence and nothing more. Never suggest that one led to the other, or that the procession was a
  response to the deaths. **This reverses an earlier decision, so it is yours to make.**

### Missing connections we can already support

1. **Prices to power.** Electricity rose 20.5% in Cebu City (`COL-06-CC`), then came the rotating brownouts. "It cost more,
   and then it went out" joins chapters 1 and 2 in one line. Say it as sequence, not cause.
2. **Overall to unequal.** Food rose 10.5% on average and 12.4% for the poorest 30% (`COL-10-CC`). That is what the average
   means for people.
3. **Year to next year.** No final Binaliw report or filed charges had been found by 23 December. The year is unfinished,
   which is a better ending than a repeated slogan.

### Redundant or overexposed

- 7.8% appears on the opening, the takeaway share image and the closing share image.
- The four-line framing appears on the cover and the closing.
- "Next ↓" links repeat the arrow button on the same screen.

---

## 6. Chapter-by-chapter assessment

### Chapter 1: Everything Cost More. Strong; sharpen it

- **Order [I]:** 7.8%, 10.5%, 49.5% is right, because it escalates. It lacks a last step about people.
- **Opening [O]:** the headline asks "How much more expensive did life get?" beside the answer. The question does no work.
- **Food [I]:** coins per ₱100 is the clearest visual on the site. It deserves the full screen.
- **Vegetables [I]:** the best moment. The caveat (under 2% of the basket) is honest and must stay.
- **Takeaway [I]:** a summary of three scenes just seen, with five buttons. Cut it.
- **More memorable [R]:** use pesos. What cost ₱100 on average in 2025 became ₱149.50 for vegetables, ₱110.50 for food and
  ₱107.80 overall. One unit, three sizes. These are average index changes, not shelf prices, and the scene must say so.

### Chapter 2: The City That Kept Us Waiting. Good idea, wrong lead

- **Alerts [I]:** the lead scene covers the whole Visayas grid, and its own caption says an alert "is not a blackout on your
  street". Opening with a number we must immediately qualify is weak. The 123 marks show quantity, not experience.
- **Brownouts [I]:** three small paragraphs with unlit bulbs. The best visual, a map of 24 of 80 barangays named at least in
  part on the 17 August schedule, is hidden behind a button.
- **Water [O]:** one scene holds a price, a leak, bus stations and a hand-over. The bus line belongs to another story.
- **Do they work together? [I]:** power and water do. Transit does not.
- **Geography [R]:** put the area in the sentence, not the footnote: "across the Visayas", "in the water district, which is
  wider than the city", "24 of Cebu City's 80 barangays".

### Chapter 3: A Difficult Year. Right tone, no thread

- **Binaliw [I]:** the best-judged scene. Keep it almost as it is.
- **Trash [I]:** belongs as Binaliw's second beat. The plain line with "61 km" is flat; a real route leaving the city would
  carry it.
- **Haze [I]:** the bars compare three hand-picked days with no scale for "bad". The memorable fact is that schools closed
  twice.
- **Dengue [O]:** "22" is set exactly like Binaliw's "36". The comparison that gives it meaning is in a sheet: 20 deaths by
  early September, against 7 a year before.
- **Do Binaliw and dengue cohere? [I]:** only by date. A disaster and a disease share no cause, and we must not imply one.
- **[R]** Make **time** the structure, with a quiet month marker: January, February, September, and dengue as the one that
  ran all year. Use a transition such as "Some of it happened in a day. Some of it took all year."

### Chapter 4: We Still Showed Up. Not enough for a chapter

- **[I]** To be direct, the evidence supports one strong scene.
- **Walk [O]:** 240,000 against 160,000. The same saved report gives 200,000 for 2024, so 2025 was a low base. The scene does
  not say so.
- **Pickleball [I]:** 114 courts in a directory shows supply, not people turning up. It does not answer the chapter's own
  question, and it follows deaths and a procession. Remove it.
- **Sinulog [O]:** not on the site. The decision log records its removal at your request, although your brief lists it. The
  5.2 million figure has no stated method. I would not restore it as a headline.
- **[R]** Make this a short final chapter of one scene in two beats: the walk on 8 January, then the procession on
  17 January, nine days after the collapse. The second beat is what makes "still" true, for Binaliw only.
- **[R]** Say "an estimate of attendance, not of residents". 1.9 million is about twice the city's population.
- **If you want a late-year example [R]:** the first Cebu City Pickleball Open, from 20 November, had 760 players entered
  (`SPT-02`). It measures participation, unlike the courts. You removed it earlier, so treat it as optional.

### Closing. Make it land

- **[I]** The poster says "My year in Cebu City" but is identical for everyone, and "93 + 30" means nothing out of context.
- **[R]** End on what 2026 leaves open: the Binaliw findings, December prices, year-end dengue figures, and a possible water
  shortfall in 2027. These are already written, inside a sheet.

---

## 7. Animation and interaction comparison

| Area | Reference does [O] | We do [O] | Missing [I] | Improve [R] |
|---|---|---|---|---|
| Section transitions | Diagonal colour wipe | Next scene scrolls up in about 0.5 s | Any sense of a turn | One wipe between chapters; quick cut within a chapter; slow fade in chapter 3 |
| Reveals | Label, hero, then detail, with a distinct entrance per card | Same rise-and-fade everywhere | Emphasis | Hero first, support after; no motion on small text |
| Statistics | Digits roll like an odometer | Count up from zero; tower digits get stretched | Weight, legibility | Move the figure out of the scaled column; count ₱100 up to ₱149.50 |
| Chart entrances | Bars, calendar and grade each move differently | Columns, coins, dots, courts and lamps mostly fade or grow | Meaning | Keep coins and columns; drop dot and court fills |
| Maps | Zooms, recolours, drops pins | Draws once on the cover, then lives in a sheet | Continuity | One city map that persists and changes (section 12) |
| Hover and focus | Custom arrow cursor over the next area | Good focus outline; false hover on the cover map | Honest signals | Remove false hover, or make the map work |
| Navigation | Tap, hold, keys, buttons, own link per card | Snap scroll, one button on phones, left/right keys | Tap, links, reliability | Paged story with tap zones and links |
| Progressive content | Guess before the answer | Text sheets on 9 of 15 scenes | Anticipation | One guess; far fewer sheets |
| Background | Colour and map change together | Flat colour changes | Depth | The map becomes the background |
| Micro-interactions | Tiles flip; right and wrong are ringed; icons idle gently | Button press and lift | Playfulness | Guess feedback in chapter 1 only |
| Loading | Outline draws itself, "Your story is ready" | Straight to content | Little | Leave it; ours needs no loader |
| Mobile | Stories gestures, with a first-card hint | Vertical swipe with hard snap | Familiar control | Tap and swipe, with a hint once |
| Reduced motion | No autoplay | Everything visible at once | Nothing | Keep, and extend to every new motion |

![Reference guess result, info panel, reduced motion and home page](audit-assets/08-reference-guess-info-reduced-motion-home.jpg)

**Performance [O].** Over the first few seconds the reference transferred about 1.3 MB and ours about 0.75 MB. All motion
proposed here can use CSS and our existing SVG shapes. **[R]** Do not add a map or animation library.

---

## 8. UX and navigation critique

| Question | Answer |
|---|---|
| Is it clear what this is? | Partly. "Cebu City 2026" is clear; "6000 Wrapped" is not explained |
| Is there a reason to continue? | Weak. The cover gives away the conclusion |
| Is navigation intuitive? | No. It looks like Stories but does not respond to taps, and short scrolls bounce |
| Do readers know where they are? | Partly. 15 equal segments do not show four chapters |
| Are chapters easy to find? | No. There is no chapter list, and the segments have no visible names |
| Is reading interrupted? | Yes. 9 of 15 scenes offer a detail sheet, and nearly every scene has a second one for sources |
| Is it too long? | Slightly. The issue is weak scenes more than the count |
| Are the visuals easy to understand? | Mostly. Alerts and haze need explanation |
| Is it easy to share? | No link preview, no address on the images, nothing personal |
| Is mobile intentional? | The layout is. The interaction is not |

**[R] Fixes**

- Group the progress bar into four labelled chapters plus cover and end.
- Use one info button in the header, in the same place on every scene, for sources and limits.
- Allow at most one extra action in a scene. If a detail matters, show it. If not, move it to the page view.
- Give every scene its own link.

---

## 9. Data visualization critique

| Visual | Clear at a glance? | Beyond the number? | Verdict [R] |
|---|---|---|---|
| Cover map | Yes | No, decorative | **Rebuild** as the story's thread |
| Price columns (7.8 / 5.8) | Yes | A little | **Keep**, fix stretched digits |
| Month-by-month line (sheet) | Yes | Yes: above the national rate every month, peaking at 9.4% in April and June | **Keep** in the page view |
| Peso coins | Yes | Yes, turns a rate into money | **Keep and enlarge** |
| Vegetable drawing | Yes | Identifies the group | **Keep**, add the guess |
| 123 alert marks | No, needs a legend and a disclaimer | No | **Remove**; one sentence instead |
| Brownout bulbs | No, the bulbs carry no data | No | **Replace** with the barangay map |
| Barangay map (sheet) | Yes | Yes, the only "is this me?" moment | **Promote** to the scene |
| Tap drawing | Yes | No | **Simplify**: ₱235.60 to ₱259.16 |
| 61 km line | Partly | No, not a real route | **Replace** with a schematic map route |
| Haze bars | No, no reference scale | Little | **Remove**; dates and class suspensions |
| Dengue pairs (sheet) | Yes | Yes, shows the change | **Promote** one pair, with its own dates |
| Walk dots | Partly | Little | **Replace** with one big number and a moving line of walkers |
| 114 courts | Yes | No | **Remove** |

- **Consistency [O]:** Cebu City solid and the comparison hollow is a good rule, used in the prices scenes and on the first
  share image. Walk reuses it for years. **[R]** Reserve it for places.
- **Dengue caution [R]:** the September comparison and the 22-death total are separate series. Show one or the other as the
  main figure and never add them.

---

## 10. Comparison matrix

| Area | 311 Wrapped | 6000 Wrapped | Gap | Recommended improvement |
|---|---|---|---|---|
| Visual identity | Poster-like; street signs, subway bars, icon badges | Flat colour, good drawings in two scenes | No recurring Cebu object | City map as signature, plus price-tag and jeepney-sign lettering |
| Typography | One hero word fills the width | Same headline size on 12 scenes | Little drama | One hero per scene, about double size |
| Color | Bright; varies card by card | Warmer, more local | No meaning by chapter | One colour family per chapter |
| Opening | Your place, one number, a joke, living map | City name, five text blocks, static map | No hook, 6000 unexplained | Explain 6000; one line of tension |
| Storytelling | List of facts, no arc | Real four-part arc | We lead, but the ending fails | Fix the 8 January sequence; surface hidden findings |
| Navigation | Tap, hold, keys, links | Snap scroll | Unreliable, no links | Paged story, reader-paced |
| Animations | One idea per card | One entrance for most scenes | Motion rarely explains | Five signature moments (section 12) |
| Interactions | Guess and reveal | Open a sheet | No participation | One guess, one barangay lookup |
| Data visualization | Clock, calendar, sign, grid | Columns, coins, dots | Some marks only count | Remove three, replace three, promote two |
| Maps | Behind most cards | Cover and one sheet | Biggest single gap | One persistent SVG map |
| Mobile | Built around thumbs | Fits, but scroll-led | Gestures | Tap zones, swipe, hint |
| Shareability | Result, link on poster, preview image | Two generic images | Nothing personal, no address | Preview tags, address, better cards |
| Sources and methodology | Info button, report, method file | Per-scene sources, page view, full register | **We are stronger** | Same rigour, one consistent button |

![Our two share images beside the reference poster](audit-assets/07-share-images-ours-ours-reference.jpg)

---

## 11. Prioritized improvement roadmap

### P0: essential

| # | Current problem | Proposed solution | Expected impact | Affects | Complexity |
|---|---|---|---|---|---|
| 1 | Chapter 4 contradicts the timeline | One scene, two beats: 8 January and 17 January; dates stated plainly | An ending that is true and moving | Ch. 3, 4, closing | Low (needs your decision) |
| 2 | Weak scenes dilute strong ones | Remove the alerts, takeaway and pickleball scenes; move transit out | Shorter, stronger | Ch. 1, 2, 4 | Low |
| 3 | Best findings hidden | Show the poorest 30%, electricity +20.5% and the 24-barangay map on screen | Meaning, not just rates | Ch. 1, 2 | Medium |
| 4 | Navigation bounces, no taps or links | Paged story: tap, swipe, wheel, keys; a link per scene; no auto-advance | It simply works | `StoryShell`, `App`, `Scene` | High |
| 5 | Scenes do not connect | One persistent SVG city map that zooms and lights up | The signature of the product | New layer from `cityShape.ts` | High |
| 6 | Cover has no hook | Explain 6000, one line of tension, real title | More people continue | `Cover` | Low |

### P1: high value

| # | Current problem | Proposed solution | Expected impact | Affects | Complexity |
|---|---|---|---|---|---|
| 7 | No participation | "Which rose most: rice, fish or vegetables?" then reveal | The moment people talk about | Vegetables | Medium |
| 8 | Same type scale throughout | One hero per scene; vary compositions | Editorial, not slides | All scenes, `styles.css` | Medium |
| 9 | Generic motion | Five signature moments; fix stretched digits and the chip | Polish | `styles.css`, `motion.tsx` | Medium |
| 10 | Links have no preview; images no address | Open Graph image and tags; address on images | Reach | `index.html`, `posterDraw.ts` | Low (needs the domain) |
| 11 | Two sheets on many scenes | One info button in the header | Calmer reading | `Scene`, `Sheet`, `StoryShell` | Medium |
| 12 | Colour has no meaning | One family per chapter | Orientation | `Scene` tones | Low |
| 13 | 15 equal progress segments | Four labelled groups, larger targets | Readers know where they are | `StoryShell` | Low |

### P2: optional

| # | Current problem | Proposed solution | Expected impact | Affects | Complexity |
|---|---|---|---|---|---|
| 14 | Share image is not personal | "My ₱100" card: the reader picks food or vegetables | More shares | Ch. 1 share | Medium |
| 15 | English only | A few Bisaya lines, checked by a fluent reader | Distinctly Cebu | Headlines | Low (needs a reader) |
| 16 | No sense of place beyond the map | Small set of drawings: jeepney sign, market tag, candle | Identity | `art.tsx` | Medium |
| 17 | Barangay pages unlinked | Link from the lookup result, labelled as older data | Depth for the curious | Brownouts | Low |

---

## 12. Recommended target experience

**Principle:** one city, one map, one year. The outline of Cebu City is always there, and the year happens to it.

| # | Scene | On screen | Map |
|---|---|---|---|
| 0 | Cover | **6000.** Cebu City's postal code. This is its 2026 | City draws itself |
| 1 | Prices | ₱100 became ₱107.80. Nationally ₱105.80 | Fades back |
| 2 | Food | ₱110.50. Almost half of the whole rise was food | Coins stack |
| 3 | Vegetables | Guess, then ₱149.50 | Hidden |
| 4 | Who paid most | Food for the poorest 30%: +12.4%, against +6.7% nationally | Hidden |
| 5 | Power | Electricity cost 20.5% more. Then it went out in turns | 24 barangays go dark; find yours |
| 6 | Water | ₱235.60 to ₱259.16. On 12 October, a leak | 10 named barangays marked |
| 7 | Binaliw | 8 January. 36 people who worked there died | Only Binaliw remains |
| 8 | Trash | 61 km away | A line leaves the city |
| 9 | Haze | Classes stopped. Then stopped again | City fades behind haze |
| 10 | Dengue | 22 deaths by 14 November | Still, dark |
| 11 | We showed up | That same 8 January, before dawn: 240,000. Nine days later: 1.9 million | A line of light through the centre |
| 12 | Still open | What 2026 leaves unfinished, then the framing line and share | Whole city lit |

Notes on the numbers:

- "Almost half" is 3.6 of 7.8 points. The poorest-30% figure covers food only; their all-prices figure stays withheld.
- Scenes 5 and 6 must keep "not being named does not mean unaffected".
- Scene 8 is a schematic: Aloguinsan is outside our map, and 61 km is the distance as reported.
- Scene 11 needs the walk route or a simple abstract line. The reported route ran from Fuente Osmeña to the Basilica.

**Five signature motions, and no more:** the city drawing itself; coins stacking to ₱149.50; barangays going dark; the
outline fading into haze; the line of light. Binaliw and dengue get a slow fade only. Reduced motion shows the final state
of each.

---

## 13. Features or content to remove

| Remove | Why |
|---|---|
| Alerts scene (93 / 30) | Regional, needs a disclaimer. Keep one sentence in the info panel |
| Chapter 1 takeaway scene | Repeats three scenes. Move sharing to vegetables |
| Pickleball courts | Supply, not participation |
| Bus stations line | Unrelated to waiting for power or water |
| Haze bar chart | Three selected days without a scale |
| Fuel and fares sheet | A second story in a hidden place. Keep in the page view |
| "Next ↓" links and "Back to the start" | Duplicate the arrow button |
| Framing line on the cover | Gives away the ending |
| "93 + 30" on the share image | Meaningless out of context |
| Cover map hover | Promises something that does not happen |

Remove from the story, not from the register or the research files.

---

## 14. Recommended implementation sequence

1. **Decide** (you): the three questions below.
2. **Edit the story first**, inside the current design: items 1, 2, 3 and 6. This gives the largest gain for the least
   code, and it tells you whether the story works before anything is rebuilt.
3. **Rebuild the frame**: items 4 and 13. Do this before animation, because transitions depend on it.
4. **Add the map layer**: item 5. Prove it on three scenes (cover, power, Binaliw) before extending it.
5. **Raise the craft**: items 7, 8, 9, 11 and 12.
6. **Prepare sharing**: item 10.
7. **Test** on real phones, in Safari and with a screen reader. Show it to three or four Cebu City residents and ask what
   they remember a day later.

Update `tests/data.test.tsx`, `scripts/visual-check.mjs`, the story specifications and the editorial direction alongside
step 2. They currently lock in the 14 data scenes and phrases such as "93 yellow".

**Main risk:** items 4 and 5 are the expensive ones. If time is short, do step 2 and items 7, 8 and 10. That gives a clearly
better publication with the existing scrolling, once the snap is relaxed so that small scrolls stop bouncing.

### Decisions for the owner

1. **May the story state that the walk and the collapse happened on the same day?** I recommend yes, as plain sequence.
   If no, chapter 4 should lead with 17 January and the word "still" needs another look.
2. **May chapter 4 become one scene, without pickleball?** I recommend yes.
3. **Tap-through or scrolling?** I recommend tap-through at the reader's own pace, with the page view kept for scrolling.
