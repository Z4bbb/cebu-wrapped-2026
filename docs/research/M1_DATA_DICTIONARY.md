# M1: Data dictionary

## Layers

| Layer | Folder | Rule |
|---|---|---|
| Raw | `data/research/raw/` (not in Git) | As downloaded; checksums in `data/research/source-manifest.json` |
| Processed | `data/research/processed/` | Script output; may include unvalidated or internal values |
| Publication | `data/publication/` | Only what a story may use; built by `scripts/build_publication.py` |

## Identifiers and dates

- `psgc`: 10-digit PSA barangay code, stored as text (leading zero). City: `0730600000`.
- 2015/2020 files use `PH072217nnn`; mapped to `0730600nnn`.
- Dates in data: ISO `YYYY-MM-DD`; periods: month abbreviations `Jan`..`Dec`. Prose periods in the metrics register are text.

## `barangay_profiles.json` (`profiles[]`)

| Field | Type, unit | Definition |
|---|---|---|
| `psgc`, `name` | text | PSA code; 2024 name |
| `population.{2015,2020,2024}` | integer, people | Census population |
| `change_2015_2024_pct`, `change_2020_2024_pct` | number, % | (later / earlier - 1) x 100 |
| `households_2024` | integer | Census households |
| `household_size_2024` | number, persons | household population / households |
| `age_share_pct.{2015,2020}.{age_0_14, age_15_64, age_65_plus}` | number, % | Share of that census population |
| `land_area_km2_computed` | number, km2 | Polygon area in UTM 51N (EPSG:32651). Not an official area |
| `density_per_km2_2024_derived` | integer | 2024 population / computed area |
| `modeled_exposure_area_pct.flood_5yr_medium_high` | number, % of land | NOAH 5-year flood, classes 2 and 3 |
| `...flood_100yr_medium_high` | number, % of land | NOAH 100-year flood, classes 2 and 3 |
| `...landslide_medium_high` | number, % of land | NOAH landslide classes 2 and 3 |
| `...storm_surge_ssa4_any` | number, % of land | NOAH storm surge advisory 4, any class |
| `rank_of_80` | integer | 1 = highest; ties share a rank |
| `flags` | list | `population_series_anomaly` |

## `cost_of_living.json`

| Field | Definition |
|---|---|
| `comparison[]` | `household_group` (`all`, `bottom30`), `code` (PSA commodity code), `label`, `cebu_city_pct`, `philippines_pct` |
| `monthly_year_on_year[].yoy_pct` | PSA's published rate: that month of 2026 against the same month of 2025 |
| `contributions_to_cebu_city_all_items_points[]` | Percentage points of the all-items change |

`bottom30` = households in the lowest 30% of incomes, as PSA defines the series.

## `metrics.csv`

`id, story, name, value, unit, geography, reference_period, published_or_updated, collected, source, url,
evidence_level, data_class, method, limitations, verification, eligibility`

- `evidence_level`: A = official dataset or publication; B = credible report naming its source; C is never included.
- `data_class`: official measurement / official record / derived by us / press-relayed official figure / estimate /
  modeled / count / press count.
- `eligibility`: `eligible`, or `eligible with caveat` (the caveat in `limitations` must be shown).

## Files added for 6000 Wrapped

| File | Fields |
|---|---|
| `barangays.geojson` | `psgc`, `name`, polygon (WGS84), simplified at 15 m with shared edges kept; display only |
| `barangay_profiles.json` `city` | City population, households, household size, age shares, computed from the 80 barangays |
| `barangay_mentions.json` | `events[]` (id, date, label, source, url); `by_psgc` event ids; `dengue_1jan_18jul_top_lists.by_psgc` (`cases`, `cases_per_1000`, only where listed); `not_matched` |
| `timeline.json` | `date`, `thread`, `title`, `url` |

A missing barangay in the mentions file means "not named in these reports", never zero.

## Calculation rules

- **Period change:** mean(index, Jan-Nov 2026) / mean(index, Jan-Nov 2025) - 1.
- **Contribution:** (weight / all-items weight) x (mean 2026 - mean 2025 of the group) / mean 2025 all items.
- **Never** turn a change in index into a price level or compare index levels between areas.
- **Quality gates** (build stops): 80 matched barangays; barangay sums equal city totals; hazard shares within 0-100;
  published monthly rates within 0.15 points of rebuilt; contributions within 0.1 of the headline; press wording present
  in the saved page.

## places.json

The line of Osmena Boulevard from Fuente Osmena to the Basilica area, drawn in the walk scene. Taken from saved
OpenStreetMap roads (ODbL, credited on the site). Longitude and latitude, for display only.

## Rebuild

```
py -3.12 scripts/fetch_cpi_2026.py
py -3.12 scripts/fetch_cpi_m1.py
py -3.12 scripts/analyze_cpi.py
py -3.12 scripts/fetch_web_evidence.py
py -3.12 scripts/build_publication.py
py -3.12 scripts/build_manifest.py
```

Fetch scripts reuse saved files. Barangay inputs come from the M0 scripts (see `data/research/README.md`). The
bottom-30 area weight comparison (`weights_bottom30_areas.json`) and the airport weather file were fetched by one-off
commands; they support the report only, not publication values.
