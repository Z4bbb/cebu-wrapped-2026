# 6000 Wrapped: story specifications

Updated 2026-12-23. Narrative and voice: [EDITORIAL_DIRECTION.md](../product/EDITORIAL_DIRECTION.md). Metric IDs
refer to [M1_VALIDATED_METRICS.md](M1_VALIDATED_METRICS.md), which holds sources, URLs, dates, levels and methods.
Data files are in `data/publication/`.

**Every card:** question or headline, finding, why it matters, visual, what it does not show, and a source line with
period and label (official / reported / estimate / modeled / organiser count). Missing is shown as missing, never
zero. Visuals need a text alternative and must not rely on colour alone.

---

**Edition: four chapters (2026-12-23),** built in `site/`; see the [frontend plan](../product/FRONTEND_PLAN.md).

## 0. Opening

- **Headline:** 6000 Wrapped. **Question:** What defined life in Cebu City in 2026?
- **Framing line:** "Everything cost more. We waited, for power and water. We lost people. We still showed up."
  Shown as our reading of the record, never as what residents felt.
- **Numbers:** 965,332 people (2024 census). Say: "Prices to November. Other figures carry their own dates."

## 1. Everything Cost More

**Question:** How much more expensive did everyday life become? **Level A**, January-November 2026 against the same
months of 2025. **Editorial line:** Start with what everyone buys.

| Scene | Finding | Visual | Metrics | Must say |
|---|---|---|---|---|
| 1.1 | All prices up **7.8%**, against 5.8% nationally | City against country | `COL-01-*` | "Rates of change, not price levels." |
| 1.2 | Food up **10.5%**, against 4.6% | Paired marks | `COL-02-*` | Name both places |
| 1.3 | Vegetables, root crops and pulses up **49.5%**, against 5.9% | One produce visual | `COL-03-*` | "One group, not your whole grocery bill. It is under 2% of the basket." |

- **In the info sheet only:** rice, fish, diesel, jeepney fare, the poorest 30%'s food (+12.4% against +6.7%).
- **Do not show:** rent, water index, price levels, a cause for the vegetable rise.
- **Hands over:** "Paying more was one thing. Then the power and water stopped."

## 2. The City That Kept Us Waiting

**Question:** How reliably did essential services keep running? **Editorial line:** The things nobody thinks about until
they stop.

| Scene | Finding | Visual | Metrics | Must say |
|---|---|---|---|---|
| 2.1 | **93 yellow and 30 red** grid alerts, 1 January to 3 September | Alert tally | `PWR-01`, `PWR-02` | "The whole Visayas grid. An alert is not a blackout in your street." |
| 2.2 | Rotational brownouts reached the city: 13 May, 17 August, 5 September | Dated strip, with the barangay map in a sheet | `PWR-03`, `timeline.json` | "Dated examples, not a count of days." |
| 2.3 | Water cost more (P235.60 to P259.16 minimum) and on 12 October a leak cut it to parts of the city | Before and after | `WAT-00` to `WAT-02` | "The water district is wider than the city. One documented interruption." |

- **Short line, not a scene:** a first stretch of bus rapid transit opened on 13 March with three stations (`TRN-03`).
  No ridership was published.
- **Outage length:** `PWR-04`, `PWR-05` (Visayan Electric, as reported by Cebu Daily News on 5 September).
- **Hands over:** "Some of what happened in 2026 was harder than waiting."

## 3. A Difficult Year

**Question:** What major challenges did the city face? Restrained design: no counting numbers, share image, victim names
or images. **Editorial line:** A landfill, the air, and a disease that did not let up.

| Scene | Finding | Visual | Metrics | Must say |
|---|---|---|---|---|
| 3.1 | 8 January, the Binaliw landfill collapsed: **36 died, 18 injured** | Plain figures, short timeline | `BIN-01` to `BIN-05` | "The cause has not been formally established." |
| 3.2 | What followed: from 20 February a Consolacion landfill refused city trucks over an unsigned payment agreement, and waste went **61 km** to Aloguinsan, at P3,904 a ton (December) | Route line | `GAR-01`, `GAR-02` | Keep both steps; the haul did not start with the collapse |
| 3.3 | September's haze, from forest fires in Indonesia: in-person classes suspended from 2 September, back on 10 September, suspended again on 21 September | Dated strip with three readings: 215, 252, 296 | `HAZ-01` to `HAZ-03` | "Readings from the Metro Cebu index. We have no count of illnesses." |
| 3.4 | Dengue: **4,732 cases, 22 deaths**, 4 January to 14 November | Total with end date | `DEN-01`, `DEN-02` | Partial year. Early-September comparison goes in the sheet |

- **Do not say:** that rain, floods, garbage or haze caused anything else here.
- **Hands over:** "The year also had days when the streets were full for another reason."

## 4. We Still Showed Up

**Question:** What brought people together? **Editorial line:** In January the streets filled, and pickleball has plenty of places to play.

| Scene | Finding | Visual | Metrics | Must say |
|---|---|---|---|---|
| 4.1 | An estimated **240,000** joined the dawn Walk with Jesus on 8 January, against about 160,000 a year before | Route of walkers | `FIE-01`, `FIE-02` | "Estimate. Foot procession only." The 17 January solemn procession (`FIE-03`, `FIE-04`) goes in the sheet |
| 4.2 | **114** pickleball courts listed at 67 places | Courts drawn one by one | `SPT-05`, `SPT-06` | "Listed" on screen; the directory's limits sit in the sources panel |

- **Closes the story:** the framing line again, then "what carries into 2027" (December prices, year-end dengue, Binaliw
  findings, MCWD's forecast shortfall `WAT-03`) and sources.
- **Removed:** marathons and running, Sinulog, cafes, ASEAN days. See the
  [catalog](M0_5_STORY_CATALOG.md).
- **Note:** 8 January is also the day of the Binaliw collapse. The story does not connect the two.

## Data and source requirements

| Story | Built from | Refresh needed | Licence or permission |
|---|---|---|---|
| Prices | PSA OpenSTAT CPI and weights | December release | PSA reuse terms unreviewed |
| Power and water | NGCP, Visayan Electric and MCWD as reported | Full-year alert tally | Cite and link only |
| Binaliw, garbage | DSWD DROMIC, press | Findings, status | Cite and link only |
| Haze | EMB 7 readings as reported | Station data, if published | Cite and link only |
| Dengue | DOH-7 and City Health Department as reported | Year-end | Cite and link only |
| Fiesta Senor, pickleball | Police, city officials, organisers and PickleSportsHub (CC BY 4.0) | None | No logos or photos without permission |
