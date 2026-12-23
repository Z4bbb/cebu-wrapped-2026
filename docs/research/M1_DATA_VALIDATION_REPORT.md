# M1: Data validation report

Date: 2026-12-23. No FOI requests, no contact with any office, no Git operations.
Later additions (power, water, pastimes, flood card): [M2_ADDITIONAL_RESEARCH.md](M2_ADDITIONAL_RESEARCH.md).
Companions: [validated metrics](M1_VALIDATED_METRICS.md), [story specifications](M1_STORY_SPECIFICATIONS.md),
[data dictionary](M1_DATA_DICTIONARY.md), [open issues](M1_OPEN_ISSUES.md), [decision log](M1_DECISION_LOG.md).

## Verdicts

| Story | Verdict | Main condition |
|---|---|---|
| Cost of living | **Ready** | Lead with food and the all-households figure; hold the bottom-30% all-items figure |
| Barangay profiles | **Ready** | No 2026 values; hazard is modeled exposure |
| Binaliw landfill collapse | **Ready** | Investigation outcome unknown |
| Dengue | **Ready, partial year** | Figures end 14 November; no 2025 comparison for that window |
| Sinulog | **Short feature only** | Crowd figure is an estimate; no economic impact figure found |
| 30 July flood | **Deferred as a feature** | No in-city gauge reading and no official impact tally |

## 1. Cost of living

Source: PSA OpenSTAT CPI, 2018=100, January 2018 to November 2026, table dated 2026-12-04. Raw responses are saved
and checksummed. Comparison is the January-November average of 2026 against that of 2025.

| Price change | Cebu City | Philippines |
|---|---|---|
| All items, all households | +7.8% | +5.8% |
| Food and non-alcoholic drinks | +10.5% | +4.6% |
| Vegetables, root crops and pulses | +49.5% | +5.9% |
| Rice | +13.5% | +11.6% |
| Fish and seafood | +19.1% | +7.0% |
| Food, poorest 30% | +12.4% | +6.7% |
| Vegetables, poorest 30% | +54.8% | +7.8% |

**Checks passed**
- Weighted commodity divisions rebuild PSA's all-items index within 0.09 index points in every month.
- Published year-on-year rates match rates rebuilt from the index within 0.05 points.
- November rates for Cebu City (8.5% overall, 36.0% vegetables) match
  [SunStar's report](https://www.sunstar.com.ph/cebu/transport-food-ease-cebu-inflation-in-nov) citing the Cebu Provincial Statistical Office.

**What drove the 7.8%** (percentage points): food 3.6; housing, water, electricity and fuels 1.7; transport 0.9;
restaurants and accommodation 0.8; everything else 0.8. Within food, cereals 1.1 (rice 0.9), fish 1.0, vegetables 1.0.
Vegetables are only 1.7% of the basket. Most of their contribution (0.61 of 0.96) comes from PSA's class
"other vegetables" (01.1.7.4), up 115%.

**Month by month** (year-on-year, all items): 4.9, 4.6, 6.8, 9.4, 9.1, 9.4, 8.4, 7.5, 8.4, 8.9, 8.5 (January to November).
The national series peaked at 7.8 in October.

**Neighbours** (all items): Cebu province 10.3%, Central Visayas 7.7%, Mandaue 7.2%, Lapu-Lapu 6.9%. Cebu City was
above the country but not the highest locally. Vegetables rose 46.7% in the province and 52.1% in Mandaue, so the
spike is not confined to the city. These are the same agency's series, not independent confirmation.

**Problems found**
1. **Rent index does not move.** It is exactly 119.8 in every month of 2025 and 2026, on 17% of the basket.
2. **Water index jumps** from 120.3 to 183.5 in June (+42.7% on the period average). The reported tariff increase was 10%.
3. **Bottom-30% weights look wrong.** LPG carries 17.8% of the basket and electricity 0.14% (national: 1.3% and 4.5%).
   LPG alone supplies 3.1 of the 10.6 points. Low electricity weights appear across Central Visayas.

**Sensitivity** (items removed, weight spread over the rest; internal check, not for publication):

| Case | Change |
|---|---|
| All households, as published | 7.8 |
| without water | 7.3 |
| without rent | 9.4 |
| without rent and water | 8.9 |
| Poorest 30%, as published | 10.6 |
| without LPG | 9.1 |

In every case Cebu City stays above the national figure for the same household group (5.8 and 7.0). The direction is
robust. The exact all-items figure is less certain than PSA's two decimals suggest.

The bottom-30% 10.6% vs 7.0% reproduces correctly but is **withheld from headlines** (decision D2). The food
comparisons for that group do not depend on the LPG weight and are eligible.

**Excluded:** the "since 2019" comparison (+26.4% city, +32.5% national). The city rent index is flat for 2019-2022 and
2024-2026, so the long-run comparison is unreliable.

## 2. Binaliw landfill collapse

| Fact | Status | Source |
|---|---|---|
| Collapse on 8 January 2026 | Confirmed | DSWD DROMIC Report #2 (A) |
| 36 dead, 18 injured | Reported, two outlets | Inquirer citing Councilor Tumulak; GMA citing the fire bureau (B) |
| 54 persons recorded as affected | Official | DROMIC (A). An assistance count, not casualties |
| PHP 579,144 assistance | Official | DROMIC (A) |
| Operations ended | 21 January (DROMIC); last person found 18 January (press) | Both kept |
| Cause | **Preliminary only** | MGB-7: possible rain saturation, engineering lapses, location (B) |
| Closure order later fully lifted; 500 t/day cap | Reported August | SunStar (B) |
| City waste 600-700 t/day; hauling to Aloguinsan | Reported | SunStar, The Freeman (B) |

Agencies seen in sources: DSWD, DENR/EMB, MGB, BFP, DILG, the city disaster office. No final investigation report,
finding of liability or charge was located. A 2025 earthquake and Typhoon Tino appear in reporting as possible factors;
neither is established.

"The Day Cebu's Waste Crisis Became a Human Tragedy" asserts a causal chain that no investigation has established.
The specification uses a factual title.

## 3. Dengue

| Window | Cases | Deaths | Source series |
|---|---|---|---|
| 1 Jan - 18 Jul 2026 | 1,228 | 10 | City Health Department, via SunStar/CDN |
| same, 2025 | 1,093 | 3 | same |
| 1 Jan - 5 Sep 2026 | 2,456 | 20 | City Health Department, via SunStar |
| 1 Jan - 6 Sep 2025 | 1,516 | 7 | City Health Department, via GMA |
| 4 Jan - 14 Nov 2026 | 4,732 | 22 | DOH Central Visayas, via Tribune |

- The September comparison is about +62% on GMA's 2025 figure; SunStar states +65.5% against 1,485. Publish both counts,
  not a percentage.
- The DOH-7 and City Health Department series differ in source. Never chain them into one line.
- No 2025 city figure for January to mid-November was found.
- Barangay counts exist only for 1 Jan-18 Jul (Guadalupe 80, Basak San Nicolas 64, Lahug 57, Labangon 53, Tisa 48, and
  others) from SunStar. It is a partial ranking, not all 80, and counts are not rates.
- A September report said no outbreak had been declared. Do not call 2026 an outbreak.

## 4. Sinulog 2026 (18 January)

- **Contingents:** 37 competing. The [organiser's list](https://www.sinulogfoundationinc.com/sinulog-2026-grand-parade-participants/)
  (12 from outside Cebu, 8 from the province, 17 city) matches the Inquirer figure. Reports of 40 include 3 guest performers.
- **Crowd:** "estimates reached 5.2 million" (GMA). No method or estimator stated. Other same-day figures were 3.3 and 4.7 million.
- **Waste:** mayor's estimate of 700-1,000 t. Claims about change from earlier years conflict.
- **Hotels:** about 90% occupancy reported before the weekend. A booking report, not a final figure.
- **Economic impact:** none found. Do not publish one.

## 5. 30 July flood

- PAGASA-Mactan, quoted by CDN: **9 mm at the Mactan gauge** between 1:30 and 3 pm; **radar estimate 22.2 mm** over
  Cebu City and Mandaue. Localized thunderstorms, not a cyclone or low-pressure area.
- The Freeman attributes 22.2 mm to the Mactan gauge. This conflicts with CDN's two articles.
- CDN describes nearly four hours of heavy rain, so the 90-minute window is not the storm total.
- Airport weather reports for Mactan record thunderstorms that afternoon, down to 350 m visibility at 3 pm. They carry no
  usable rainfall amounts. NOAA's daily files for the station end in August 2025.
- At least 16 areas flooded (Manila Times). Sitio Dakit, Guadalupe, had stranded families (SunStar). No consolidated count
  of evacuees or damaged homes was found.
- City officials and engineers cite drainage capacity, clogged waterways, high tide and urbanisation
  ([SunStar](https://www.sunstar.com.ph/cebu/why-does-cebu-city-flood-so-quickly)). These are general explanations; no
  tide or river measurement for 30 July was obtained.

The evidence supports "a thunderstorm flooded many neighbourhoods". It does not measure how much rain fell on them.

## 6. Barangay profiles

- 80 of 80 barangays matched on PSGC code across population, households, age, boundaries and hazard tables.
- Barangay sums equal the city totals: 922,611 (2015), 964,169 (2020), 965,332 (2024).
- 2015 and 2020 age files reproduce every barangay's census total exactly.
- Computed city area 289.12 km2 against PSA's 293.17 km2 (-1.4%).
- Cogon Ramos (3,339, 2,693, 9,902) is flagged, not corrected.
- Very small barangays produce extreme densities (Suba Pob. about 114,500/km2). Show with a caveat.

## 7. Secondary topics

| Topic | Decision | Reason |
|---|---|---|
| Brownouts | Defer | Press reports of episodes; no 2026 series |
| Water supply and rates | Context only | Reported 10% tariff increase; no interruption data; CPI water index doubtful |
| Cafés | Defer | OpenStreetMap coverage changes, so no growth claim |
| Pickleball | Defer | Single venue reports; no defensible count. No further directory collection |
| Fun runs | Exclude | No credible count |
| Business openings and closures | Exclude | No data obtained |
| Road crashes | Exclude | 2026 reporting conflicts |
| Fires | Defer | One year-on-year figure whose comparison is doubtful |
| Crime | Exclude | No validated figure obtained |
| Rents | Exclude | CPI rent index is flat |

These rest on M0.5 searches; M1 did not research them further.

## Method limits

- PSA statistical releases on its regional site refused automated requests earlier; OpenSTAT, the official dataset, was
  used instead. PSA reuse terms have not been reviewed.
- Press figures are what a report attributes to an office. We do not hold the underlying datasets.
- Some outlets refused requests (for example BusinessMirror's dengue page). Refusals were not worked around.
