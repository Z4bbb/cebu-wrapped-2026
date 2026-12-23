# Data source register

Accessed 2026-12-22 and 2026-12-23. "Obtained" means the file is in `data/research/raw/` and was opened. Per-file checksums are in `data/research/source-manifest.json`.

## Access classes

1. Downloaded · 2. Public, manual access · 3. API or portal · 4. FOI request · 5. Reports only · 6. Mentioned, not accessible now · 7. Not found or not verified

## Sources obtained

| ID | Source | Custodian | URL | Class | Licence |
|---|---|---|---|---|---|
| S01 | 2024 population and households by barangay | PSA OpenSTAT, table `0071A6DTPH6` | https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/1A/PO_2024/0071A6DTPH6.px | 1, 3 | Reuse terms not reviewed |
| S02 | City tables: 2000-2015 totals, 2024 growth, density, age/sex, urban/rural, 2020 age/sex | PSA OpenSTAT | https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/ | 1, 3 | Same |
| S03 | 2020 population by barangay | PSA via HDX | https://data.humdata.org/dataset/2020-census-total-population-by-barangay_admin4 | 1 | CC BY |
| S04 | 2015 population by barangay, single year of age and sex | PSA via HDX | https://data.humdata.org/dataset/philippines-2015-census-population-admin4-single-age | 1 | CC BY |
| S05 | 2020 population by barangay, single year of age and sex | PSA via HDX | https://data.humdata.org/dataset/popn-single-year-age-sex-and-barangay-census-2020 | 1 | CC BY |
| S06 | Administrative boundaries (COD-AB) | NAMRIA and PSA via UN OCHA | https://data.humdata.org/dataset/cod-ab-phl | 1 | CC BY-IGO |
| S07 | Flood (5, 25, 100-year), landslide and storm surge (SSA4) hazard, Cebu | Project NOAH; mirrored by BetterGov.ph | https://huggingface.co/datasets/bettergovph/project-noah-hazard-maps | 1 | ODbL 1.0 |
| S08 | Detailed flood and rain-induced landslide susceptibility | DENR-MGB ArcGIS server | https://controlmap.mgb.gov.ph/arcgis/rest/services/GeospatialDataInventory_Public | 3 | **None stated** |
| S09 | Typhoon Kalmaegi (Tino) flood proxy map, 4 Nov 2025 | Earth Observatory of Singapore | https://data.humdata.org/dataset/eos-rs-philippines-central-typhoon-kalmaegi-floods-nov-2025 | 1 | CC BY 4.0 |
| S10 | Points of interest, roads, building centres | OpenStreetMap (Overpass) | https://www.openstreetmap.org/copyright | 3 | ODbL 1.0 |
| S11 | Daily rainfall and temperature, 2000 to 2026-12-15 | Open-Meteo (reanalysis, one point) | https://open-meteo.com/en/docs/historical-weather-api | 3 | CC BY 4.0 |
| S12 | 2022-2025 population projections | PSA via HDX | https://data.humdata.org/dataset/cod-ps-phl | 1 | CC BY-IGO. Not used: the census supersedes it |

S07 is a third-party mirror. All five hazard archives and the licence PDF match the mirror's own checksums, but that does not prove they match NOAH's originals.

## Sources read but not obtained as data

| ID | Source | What it gives | Class |
|---|---|---|---|
| S20 | [CDN, 29 May 2025](https://cebudailynews.inquirer.net/639873/teu-ccpo-cebu-city-records-more-road-accidents-in-q1-2025), citing CCPO Traffic Enforcement Unit | 7,627 road accidents in Cebu City in 2024, monthly | 5 |
| S21 | [PSA RSSO7 release 2026-SR22-009](https://rsso07.psa.gov.ph/system/files/attachment-dir/2026-SR22-009.pdf) (first 5 of 14 pages) | 2023-2024 labour indicators for Cebu City | 5 |
| S22 | [SunStar, Tino casualties](https://www.sunstar.com.ph/cebu/cebu-city-reports-17-deaths-after-tino) (search excerpt only) | CCDRRMO: 30 casualties, 17 deaths | 5 |
| S23 | [CDN, garbage spending](https://cebudailynews.inquirer.net/788547/cebu-city-garbage-spending-tops-%E2%82%B11b-as-councilors-question-waste-plan) (search excerpt only) | About 600-700 t of waste a day | 5 |
| S24 | [LTO annual reports](https://lto.gov.ph/wp-content/uploads/2023/09/Annual-Report_q4-2020.pdf) (search excerpt only) | Vehicle registrations by region, not city | 5 |
| S25 | [Mobility Database](https://mobilitydatabase.org/) | Three Philippine GTFS feeds listed; none identified for Cebu | 7 |
| S26 | [Project CCHAIN](https://data.humdata.org/dataset/project-cchain) | Barangay panel for 12 cities, **not** Cebu City | 7 |

## Could not be accessed

| Source | What happened | Next step |
|---|---|---|
| eFOI portal, including your three FOI leads and the flood-history request | HTTP 503, maintenance advisory ADV-2026-10-01. Interim channel `foi.gov.ph/standard-requests` is a Google Form that needs sign-in | Retry later |
| Internet Archive copies | "Temporarily offline". A 2025-11-16 snapshot of the PSA population request is listed but was not read; 2026-01-06 for the LiPAD layer | Retry later |
| LiPAD-FMC flood layer (your lead) | Maintenance page | Retry; NOAH covers the need for now |
| `psa.gov.ph` (PSGC pages, press-release spreadsheets) | HTTP 403 to automated clients | Download by hand in a browser |
| `cebucity.gov.ph`, `apps.dpwh.gov.ph`, `nhfr.doh.gov.ph` | HTTP 403 | Browse by hand |
| GHSL built-up rasters (EU JRC) | Service unavailable until 4 January | `scripts/fetch_ghsl.py` is ready to run then; untested past the download |
| GeoRisk ArcGIS root | Lists no public services | None |

## Not inspected

Geoportal Philippines, PSADA microdata, data.gov.ph, DILG, DICT, PAGASA station records, DepEd school masterlist, World Bank and academic repositories (beyond what HDX indexes). No claim is made about what they hold.
