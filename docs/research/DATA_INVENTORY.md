# Data inventory and priority

Source IDs refer to [DATA_SOURCE_REGISTER.md](DATA_SOURCE_REGISTER.md). Tiers: **1** essential, **2** strong support, **3** later, **Blocked** needs access, permission or verification.

## Tier 1

| Dataset (description) | Resolution | Time | Format | Obtained | Completeness and limits | Use |
|---|---|---|---|---|---|---|
| Barangay population and households (S01) | 80 barangays | 2024 (1 Jul) | API: JSON, CSV | Yes | 80/80; sums match city row | Rankings, density, household size |
| Barangay population history (S03, S04) | 80 barangays | 2015, 2020 | XLSX, CSV | Yes | 80/80; sums match official totals | Change over time |
| Barangay boundaries (S06) | Polygon | valid from 2025-02-13 | GeoJSON, SHP, GDB | Yes | 80/80 match PSA codes; not a legal survey | All maps, spatial joins |
| NOAH hazard layers (S07) | Polygon | Modelled scenarios | SHP | Yes | Exposure model, not events | Hazard maps |
| City population series and age/sex (S02) | City | 2000-2024 | CSV | Yes | Age/sex in 2024 covers household population (946,912) | Context |

Update frequency: census about every 5 years; boundaries irregular; NOAH layers have no published schedule.

## Tier 2

| Dataset | Resolution | Time | Obtained | Limits | Use |
|---|---|---|---|---|---|
| Barangay age and sex (S04, S05) | 80 barangays | 2015, 2020 | Yes | No 2024 barangay age data | Age profiles |
| Urban/rural class (S02) | Barangay | 2024 | Yes | PSA table gives 62 barangays with urban population; Wikipedia says 58 urban. Use PSA | Map context |
| Rainfall and temperature (S11) | One point (~city) | 2000-2026, daily, no gaps | Yes | Reanalysis, not gauge readings; likely smooths extremes | Year in weather |
| OSM roads and facilities (S10) | Point, line | Current | Yes | Volunteer coverage, uneven | Context maps only |
| Labour indicators (S21) | City | 2023, 2024 preliminary | Read | Survey estimates | Stat cards |

## Tier 3

| Dataset | Why later |
|---|---|
| GHSL built-up surface, 2000-2020 | Good candidate for urban change; unavailable until 4 January |
| OSM buildings (42,647 in the city) | Far too incomplete for counts against 298,505 households |
| Vehicle registrations (S24) | Regional only |
| Waste tonnage (S23) | One press figure, no series |
| Population projections (S12) | Superseded |

## Blocked

| Dataset | Blocker | Route |
|---|---|---|
| Road accident records with location and date | Only press totals found; CDN reports cause and type are held at individual police stations | FOI (template A) |
| Flood incidents by barangay, including Tino | No dataset found | FOI (template B) |
| Citizen complaints / service requests (311 equivalent) | **None found** for Cebu City | Ask the city what it logs (template C) |
| MGB susceptibility (S08) | Downloaded, but no licence; 3 landslide features failed | Ask MGB (template F) |
| Kalmaegi flood proxy (S09) | Downloaded and licensed, but not reliable enough in dense areas (see quality assessment) | Editorial use needs ground records |
| Business establishments | Barangay counts not found | FOI (template D) |
| Official school and health facility lists | DOH registry returned 403; DepEd not inspected | Manual download |
| Public transport routes (GTFS) | None identified for Cebu | Ask the city or LTFRB 7 |
| Traffic speed and travel time | Not searched beyond transit; assume commercial | Out of MVP |
| Vacancy, land use, zoning; parks, markets, streetlights as official inventories | Not found. OSM has 3 street lamps mapped | FOI (templates E, C) |

## Priority scores

1 (poor) to 5 (strong).

| Dataset | Relevance | Publisher | Geography | History | Access | Quality | Stories | Tier |
|---|---|---|---|---|---|---|---|---|
| Population 2015-2024 | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 1 |
| Boundaries | 5 | 4 | 5 | 1 | 5 | 4 | 3 | 1 |
| NOAH hazards | 5 | 4 | 5 | 1 | 5 | 3 | 5 | 1 |
| Rainfall | 3 | 3 | 2 | 5 | 5 | 3 | 3 | 2 |
| OSM | 3 | 2 | 4 | 1 | 5 | 2 | 2 | 2 |
| Accident totals | 5 | 3 | 1 | 1 | 2 | 2 | 3 | Blocked |
