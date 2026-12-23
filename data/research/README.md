# Research data

- `raw/`: originals as downloaded. Ignored by Git. Do not edit.
- `processed/`: derived by `scripts/`. Small enough to commit.
- `source-manifest.json`: publisher, URL, licence, period, retrieval date and SHA-256 for each raw file.

Retrieval dates are taken from file modification times.

| Processed file | Contents | Licence to carry |
|---|---|---|
| `cebu_city_barangay_population_2024.csv` | Population and households | PSA |
| `cebu_city_barangay_population_history.csv` | 2015, 2020, 2024 | PSA; CC BY (HDX) |
| `cebu_city_barangay_density_2024.csv` | Density on computed area | PSA; CC BY-IGO |
| `cebu_city_barangays.geojson` | 80 polygons | CC BY-IGO |
| `cebu_city_barangay_hazard_area_share.csv` | Percent of land per hazard level | ODbL (NOAH) |
| `cebu_city_kalmaegi_flood_proxy.csv` | Satellite flood flags. Not for publication as fact | CC BY (EOS) |
| `cebu_city_osm_counts_by_barangay.csv` | Mapped features | ODbL (OSM) |
| `cebu_city_cpi.csv` | PSA price index, Cebu City and Philippines, 2019 to Nov 2026 | PSA |
| `cebu_city_osm_lifestyle_by_barangay.csv` | Mapped cafés, restaurants, gyms and pitches, Dec 2026 | ODbL (OSM) |
| `quality_checks.json` | Cross-checks, including unpublished MGB comparison | Internal |

See `docs/research/TECHNICAL_RECOMMENDATIONS.md` for the run order.

## M1 (validation)

Processed additions: `cebu_city_cpi_weights.csv`, `cpi_area_comparison.csv`, `cebu_city_cpi_contributions.csv`,
`cebu_city_cpi_sensitivity.csv` (internal check only). Publication-ready files are in `data/publication/`
(`barangay_profiles.json` carries ODbL from NOAH; `cost_of_living.json`; `metrics.csv`; `checks.json`).
Start at `docs/research/M1_DATA_VALIDATION_REPORT.md`; field definitions and rebuild order are in `M1_DATA_DICTIONARY.md`.
Publication files also include `barangays.geojson`, `barangay_mentions.json` and `timeline.json`.
