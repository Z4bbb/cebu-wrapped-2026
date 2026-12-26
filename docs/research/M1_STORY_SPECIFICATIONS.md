# 6000 Wrapped: story specifications

Updated 2026-12-23. Narrative and voice: [EDITORIAL_DIRECTION.md](../product/EDITORIAL_DIRECTION.md). Metric IDs
refer to [M1_VALIDATED_METRICS.md](M1_VALIDATED_METRICS.md), which holds sources, URLs, dates, levels and methods.
Data files are in `data/publication/`.

**Every card:** question or headline, finding, why it matters, visual, what it does not show, and a source line with
period and label (official / reported / estimate / modeled / organiser count). Missing is shown as missing, never
zero. Visuals need a text alternative and must not rely on colour alone.

---

**Edition: on paper, on the street, 18 scenes (2026-12-23),** built in `site/`; see the [frontend notes](../product/FRONTEND_PLAN.md).
Scene names are the page links.

| Scene | Finding | Visual | Metrics | Must say |
|---|---|---|---|---|
| `cover` | 6000 is the postal code; people started walking at about 4:20 | City outline | `FIE-05` | Our reading, not a survey |
| `plans` | Eight of the mayor's 19 projects | Pick up to three | `PLN-00` | Our selection |
| `binaliw` | 8 January: **36** people who worked there died | One barangay, silent | `BIN-*` | Cause not established; nothing links it to the list |
| `trash` | About **15 of 100** kilos need a landfill; P1.01 billion set aside | Guess, 100 marks, silent | `GAR-04` to `GAR-09` | A councilor's account of the study |
| `hundred` | P100 became **P107.80**; P3.62 of the rise was food | One figure | `COL-01-*`, `COL-CON-1` | Not a full year yet |
| `vegetables` | P149.50, nationally P105.90 | Guess, stacks | `COL-03-*` | Under 2% of the basket |
| `raise` | Minimum wage +7.8%, prices +7.8%, poorest 30%'s food +12.4% | Three bars | `WAG-*`, `COL-*` | Legal minimum; no cause |
| `jeepneys` | About 40% of public transport stopped in April | Ten jeepneys, four outlined | `JEE-*` | Leaders' estimate, wider than the city |
| `power` | 25 of 80 barangays on the 17 August schedule | Lit map, lookup | `PWR-03` to `PWR-05` | A barangay left off could still have lost power |
| `bus` | **3,570** riders met a target cut from 87,000 to 3,600 | Guess, 87 marks | `BRT-*` | Most of the route was dropped; trips got faster |
| `rain` | 22 mm; water reportedly at a basketball ring | To scale, silent | `RAI-*` | No hill reading found |
| `homes` | 170 families, P108.46 million, due August 2021 | 170 dark windows, silent | `HOM-*` | No ruling on responsibility |
| `skate` | Promised in 2018; still none | A ramp and four dates | `SKA-*` | No decision on the courts found |
| `play` | School golds, seniors' walk, free runs, a church court | Four tiles | `PLA-*` | Not a measure of participation |
| `pride` | 20,088 registered; 69 barangays | 201 marks | `PRI-*` | Organisers' count; no list of barangays |
| `walk` | About 240,000 walking on 8 January | One light per 1,000 | `FIE-01`, `FIE-02`, `FIE-05` | Same day as the collapse |
| `check` | No report that any of the eight was finished | The list, the reader's picks first | `PLN-00` | No report found is not proof of nothing done |
| `again` | 16 December Mass; 7 January 2027 | Poster | `MIS-01`, `FIE-06` | One church; dates can change |

On `#/also`: `food`, `poorest`, `april`, `water`, `garbage`, `haze`, `dengue`, `procession`, `open`. Their specification is unchanged.

**Do not say:** that rain, floods, garbage or haze caused anything here; why vegetables rose; that crowds answered the
collapse.

**Out of the story, still in the register:** regional grid alerts (93 yellow, 30 red; now in the power notes), transit
stations, pickleball courts, marathons, Sinulog, cafes, ASEAN days. See the [catalog](M0_5_STORY_CATALOG.md).

## Data and source requirements

| Story | Built from | Refresh needed | Licence or permission |
|---|---|---|---|
| Prices | PSA OpenSTAT CPI and weights | December release | PSA reuse terms unreviewed |
| Power and water | NGCP, Visayan Electric and MCWD as reported | Full-year alert tally | Cite and link only |
| Binaliw, garbage | DSWD DROMIC, press | Findings, status | Cite and link only |
| Haze | EMB 7 readings as reported | Station data, if published | Cite and link only |
| Dengue | DOH-7 and City Health Department as reported | Year-end | Cite and link only |
| Fiesta Senor | Police and city officials as reported | Next edition | No photos without permission |
| Osmena Boulevard line | OpenStreetMap | None | ODbL; credited on the site |
