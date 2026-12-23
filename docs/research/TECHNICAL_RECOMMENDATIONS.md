# Technical recommendations

## What the data requires

80 polygons, a few thousand rows of tables, a handful of hazard layers, sources that change yearly at most. All heavy work is offline preprocessing.

## Recommendation

| Need | Choice |
|---|---|
| Processing | Python 3.12, pandas, GeoPandas, pyogrio, Shapely (in use now) |
| Storage | Files: raw originals (not committed), processed CSV and GeoJSON (small, committable) |
| Delivery | Build static JSON/GeoJSON for the site. No server, database or API |
| Database | **No PostGIS yet.** Add it when incident points arrive in volume, or users need ad-hoc queries |
| Ingestion | One fetch script per source, run by hand. Schedule only when a source updates often |
| Provenance | `source-manifest.json`: URL, licence, period, retrieval date, SHA-256 |
| Frontend | Out of scope for M0 |

## Suggestions for M1

- One `metrics.json` per barangay keyed by PSGC, each value carrying its source ID, reference year and caveat, so the site cannot show a number without them.
- Turn the script assertions (80 barangays, totals match) into tests that fail the build.
- Simplify polygons for the web and keep full resolution for calculations.
- Pin library versions; `requirements.txt` is currently unpinned.
- Snapshot sources that move: OSM, MGB and HDX files change in place. The OSM, Open-Meteo and EOS scripts reuse saved files; other fetch scripts may overwrite on rerun, so archive `raw/` per edition.
- Store large originals outside Git. The raw folder is about 620 MB.

## Metro Cebu

Make the city PSGC prefix a parameter (`07306` is hard-coded in several scripts) and keep the city as a column in every output.

## Run order

```
py -3.12 -m pip install -r requirements.txt
py -3.12 scripts/fetch_static.py
py -3.12 scripts/fetch_openstat.py
py -3.12 scripts/fetch_openstat_city.py
py -3.12 scripts/extract_population.py
py -3.12 scripts/fetch_hdx.py
py -3.12 scripts/build_population_history.py
py -3.12 scripts/build_boundaries.py
py -3.12 scripts/analyze_hazards.py
py -3.12 scripts/fetch_mgb_and_eos.py
py -3.12 scripts/fetch_osm_and_weather.py
py -3.12 scripts/quality_checks.py
py -3.12 scripts/build_manifest.py
```

The sequence ran without errors on 2026-12-22 with large downloads already present. It has not been run on a clean machine.
