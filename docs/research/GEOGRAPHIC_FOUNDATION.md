# Geographic foundation

## Barangay list

PSA codes and names for 80 barangays come from the 2024 census table (S01). The city is PSGC `0730600000`; barangays are `0730600001` onward. The list is in `data/research/processed/cebu_city_barangay_population_2024.csv`.

**Use the PSGC code as the key, never the name.** Names differ by suffix between sources ("Lahug" vs "Lahug (Pob.)", "Lorega" vs "Lorega (Lorega San Miguel)").

## Boundaries

Chosen source: COD-AB admin level 4 (S06), attributed to NAMRIA and PSA, distributed by UN OCHA, CC BY-IGO. File version 1, `valid_from` 2025-02-13, updated 2026-12-18.

Checks (`scripts/build_boundaries.py`):

| Check | Result |
|---|---|
| Features | 80, one per PSA code |
| Invalid geometries | 0 |
| Overlaps | 0.0000 km² |
| Interior holes | 0 |
| Total area | 289.12 km², against PSA's land area of 293.17 km² (1.4% less) |
| CRS | EPSG:4326 |
| Area calculations | EPSG:32651 (UTM 51N) |

Code crosswalk: the current release uses dotted P-codes (`PHL.007.002.017.001`). `adm4_srcid` holds the older form `PH0702217001`, whose last three digits match the last three of the 10-digit PSGC. This rule was confirmed by name for Cebu City only. Do not assume it elsewhere without checking.

**This is the best openly licensed source found, not a legal boundary.** No survey-grade or city-certified file was obtained. Disputed edges and reclaimed land (South Road Properties) should be checked against city or DENR-LMB maps.

## Other sources

- OpenStreetMap boundaries were not used. They are not official.
- DENR-LMB shapefile (your lead) could not be read: eFOI was down.
- MGB hazard polygons are not barangay-based and are clipped to S06.

## History of boundary changes

Not researched in depth. All 80 codes join across 2015, 2020 and 2024, and the barangay sums equal the city totals. That shows the set of units is stable, not that their edges are.

One anomaly: **Cogon Ramos** goes from 3,339 (2015) to 2,693 (2020) to 9,902 (2024). The cause is unknown (redevelopment, enumeration or assignment are all possible). Confirm with PSA before publishing any figure about it.

## Assigning point data to barangays

A point-in-polygon join works technically. Reliability depends on the point:

- Coordinates from GPS: good, except within a few tens of metres of an edge.
- Geocoded street names or landmarks: weak, especially along boundary roads. Keep the geocoding confidence and an "unassigned" bucket.
- No accident or incident points were obtained, so none of this has been tested on real incidents.

The smallest barangay is 0.075 km² (about 275 m across), so geocoding error of 100 m can move a record.

## Metro Cebu

The same national boundary file and census tables cover Mandaue, Lapu-Lapu, Talisay and the other Metro Cebu LGUs. Expansion is a filter change plus a fresh code-crosswalk check.
