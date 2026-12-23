# Story opportunities, ranked by feasibility

Figures below are analysis outputs for feasibility. Re-check them before publishing. Headlines are working titles.

> Superseded by the [M0.5 catalog](M0_5_STORY_CATALOG.md). Kept as the M0 record.

## Ready for the first edition

### 1. Where Cebu lives
- **Question:** Which barangays hold the most people, and which are the most crowded?
- **Data:** S01, S06. **Resolution/time:** barangay, 2024.
- **Analysis:** rank by count and by density.
- **Visual:** paired choropleth with a ranked list.
- **Early signal:** Guadalupe 70,076, Tisa 46,812, Lahug 46,002. Density order is different (Suba Pob., Pasil, Lorega lead); rank correlation between the two is only 0.53.
- **Caveats:** density uses computed area; tiny barangays are sensitive.

### 2. A city that barely grew, and barangays that moved
- **Question:** Where did population rise and fall?
- **Data:** S01-S04, S06. **Time:** 2015, 2020, 2024; city from 2000.
- **Analysis:** absolute and annualised change.
- **Visual:** city line 2000-2024, diverging choropleth, barangay sparklines.
- **Early signal:** city 964,169 to 965,332 (2020 to 2024); 47 barangays grew and 33 shrank.
- **Caveats:** census shows where people were counted, not why they moved. Hold Cogon Ramos until explained.

### 3. Water's reach: flood exposure
- **Question:** How much of each barangay lies in modelled flood zones?
- **Data:** S07 (S08 as a private cross-check). **Time:** none; scenarios.
- **Visual:** map with a 5/25/100-year switch.
- **Early signal:** 11.8% of city land in the 100-year layer; San Roque, Pasil, Mambaling, Carreta and Lorega have the highest medium-and-high shares.
- **Caveats:** say "modelled to flood in a 1-in-100-year rain", never "floods". Land area, not people. A 1-in-100-year event has a 1% chance in any year.

### 4. The hills: landslide susceptibility
- **Data:** S07. **Visual:** choropleth plus terrain map.
- **Early signal:** 62% of city land is medium or high; Pamutan, Buot-Taup Pardo and Sapangdaku lead.
- **Caveats:** susceptibility, not events. High-share barangays are often large and thinly populated, so pair with population.

### 5. The year in rain
- **Question:** How did 2026 compare with 2000-2025?
- **Data:** S11. **Resolution:** one point. **Time:** daily.
- **Visual:** cumulative rainfall curve against past years.
- **Caveats:** modelled, not gauged; 2026 is incomplete until 31 December. Ideally swap in PAGASA data.
- This is the **only** story with 2026 data.

### 6. Young city
- **Data:** S02 (2024 city), S05 (2020 barangay). **Visual:** population pyramid.
- **Early signal:** 20-24 is the largest five-year group (103,875 in 2024).
- **Caveats:** do not mix 2020 barangay and 2024 city figures in one chart.

## Possible with care

| Story | Condition |
|---|---|
| Who lives near the coast (storm surge) | SSA4 is the worst scenario (surge above 5 m); add SSA1-3 before showing |
| Road accidents, citywide | A single attributed 2024 figure and monthly chart; no comparison, no map |
| Working Cebu | City cards from S21, labelled preliminary survey estimates |
| Schools and hospitals | Show as "places mapped in OpenStreetMap", no rankings; better after DepEd/DOH lists |

## Not feasible yet

| Story | Missing |
|---|---|
| Where accidents concentrate | Located records |
| What Cebu complains about | Any complaints dataset |
| Where Tino flooded | Barangay incident records |
| Changing urban landscape | GHSL (retry after 4 January) |
| How infrastructure is distributed | Official inventories |
| Garbage, business, vehicles | Series or barangay detail |
