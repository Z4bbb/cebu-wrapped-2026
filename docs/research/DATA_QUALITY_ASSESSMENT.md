# Data quality and analysis feasibility

Numbers come from `scripts/quality_checks.py` and the other scripts, run 2026-12-22/23.

## Population (S01-S05)

- No missing values or duplicate codes for 80 barangays.
- Barangay sums equal official city totals: 922,611 (2015), 964,169 (2020), 965,332 (2024).
- The 2020 single-age file also sums to 964,169.
- **Intervals differ:** Aug 2015 to May 2020 to Jul 2024. Use annualised rates when comparing periods.
- 2015 and 2020 files are redistributions through HDX, not direct PSA downloads.
- Cogon Ramos anomaly: see the geographic foundation.
- Density uses computed boundary area, not an official barangay land area. Very small units are sensitive: Suba Pob. shows about 114,500/km² on 0.094 km².

## Hazard layers (S07, S08)

- Three NOAH flood multipolygons per scenario and 54 landslide geometries were invalid and repaired with `make_valid`.
- Share of the city's 289.12 km² inside NOAH zones (all levels): flood 5-year 1.8%, 25-year 2.3%, 100-year 11.8%; landslide 69% (medium and high 62%).
- The jump from the 25-year to the 100-year layer is large. Confirm with NOAH's documentation before explaining it.
- **Independent comparison, flood (medium and higher):** NOAH 100-year vs MGB rank correlation 0.65 across barangays; 6 of the top 10 are shared (Cogon Pardo, Lorega, Mambaling, Pahina San Nicolas, Pasil, Tinago). Broad agreement, not interchangeable rankings.
- MGB gives no date, method or licence on the service. Three landslide features (IDs 130-132) failed to download, so that layer is incomplete.
- **Area share is not population share.** No count of residents exposed can be derived without knowing where homes are inside each barangay.

## Kalmaegi flood proxy (S09)

- Rank correlation with NOAH 100-year by barangay: **0.09**. 3 of the top 10 shared.
- The publisher calls it preliminary and says it may be less reliable over urban and vegetated areas.
- The image is from 4 November 2025, and the radar method compares before and after, so water that had drained by overpass time would be missed.
- Conclusion: **do not present it as the record of where Tino flooded.** It also does not show the NOAH model is wrong.

## Rainfall (S11)

- 9,846 days, none missing.
- Annual totals at the point: 2023 2,837 mm; 2024 2,027; 2025 3,168; 2026 2,103 to 15 December.
- 4 November 2025: 184.8 mm. This is a model value; get PAGASA station data before quoting any extreme.

## OpenStreetMap (S10)

- 196 schools, 19 hospitals, 32 clinics, 22 marketplaces, 94 parks mapped inside the city; 1,406 km of roads.
- 5 likely duplicate named amenities (same type and name within 100 m).
- 11 barangays have no mapped school. That is **not** evidence they have none.
- 3 street lamps and 42,647 buildings: plainly incomplete.
- Never rank barangays on "service access" from OSM alone.

## Accident totals (S20)

- Press report of police unit data. Monthly values add to the stated 7,627.
- The article says its 2025 first quarter is 11.94% above "2023", but the comparison shown is with 2024 (1,988 vs 1,776).
- No definition of "road accident", no locations, severity or vehicle type.
- Counts reflect what reaches police.

## What each dataset can support

| Analysis | Population | Hazards | Rainfall | OSM | Accident totals |
|---|---|---|---|---|---|
| Barangay ranking | Yes | Yes (area share) | No | No | No |
| Citywide statistic | Yes | Yes | Yes (caveat) | Weak | Yes (attributed) |
| Year over year | Yes (census years) | No | Yes | No | No (one full year) |
| Monthly or seasonal | No | No | Yes | No | 2024 only |
| Choropleth | Yes | Yes | No | Weak | No |
| Point heatmap or clustering | No | No | No | Facilities only | No |
| Editorial finding | Yes | Yes (model wording) | Yes | No | Limited |

## Privacy

Nothing obtained contains personal data. Future FOI results on accidents or complaints should exclude names, plates, contacts and exact home addresses, and published maps should aggregate small counts.

## Licensing

- ODbL (NOAH, OSM): a distributed derived database must be offered under ODbL. `cebu_city_barangay_hazard_area_share.csv` and `cebu_city_osm_counts_by_barangay.csv` are such derivatives.
- CC BY and CC BY-IGO: attribute.
- MGB: no licence stated, so do not publish.
- PSA: terms not reviewed. From general knowledge, not checked here: section 176 of the Intellectual Property Code says government works carry no copyright but require agency approval for use for profit. Confirm before monetising.
