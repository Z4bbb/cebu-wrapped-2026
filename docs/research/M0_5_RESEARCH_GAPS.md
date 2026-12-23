# M0.5 research gaps and follow-ups

Nothing has been submitted and no one has been contacted. M0's drafts are in [FOI_RESEARCH.md](FOI_RESEARCH.md).

## Before publication

| # | Action | Unblocks | When |
|---|---|---|---|
| 1 | Rerun `fetch_cpi_2026.py` after deleting `raw/psa-openstat-cpi/` | December and full-year prices | After the early-January release |
| 2 | Rerun `fetch_m05_snapshots.py` with the end date moved to 31 December (delete `raw/m05/` first) | Full-year rain, year-end map | January |
| 3 | Ask PSA about the vegetable, rent and water indices (draft below) | T03 headline | Before design |
| 4 | Open every level C figure that will be used | T13 start date, T16, T23 | Before copy |
| 5 | Confirm PSA reuse terms; check Open-Meteo terms if commercial | All price and weather charts | Before launch |
| 6 | Validate pickleball venues and a café sample by hand | T17, T18 | Before chapter 4 |
| 7 | Recheck Binaliw, landfill and hauling status | T05 | At publication |

## Missing data

| Gap | Best route |
|---|---|
| Station rainfall and heat, 2026 | PAGASA (M0 template H) |
| Monthly crashes by barangay, 2025-2026 | M0 template A |
| Flood situation reports, 22 and 30 July 2026 | M0 template B, narrowed |
| Weekly dengue by barangay, year-end | Draft below |
| Business permits by line and barangay | M0 template D |
| Garbage tonnage and cost | M0 template G |
| Brownout days affecting the city | NGCP and Visayan Electric advisories |
| Sinulog crowd method, earlier years | Sinulog Foundation or city disaster office |
| Tourist arrival definition and table | DOT Region 7 |
| Rents | No public series found |
| Participation in sport and events | Organiser results; none consolidated |
| Built-up change | `fetch_ghsl.py` after 4 January |

## Licensing not settled

- PSA terms not reviewed (M0).
- Community and commercial directories state no reuse licence: do not republish their lists without permission.
- MGB layers still have no licence; unchanged.
- News pages: facts may be cited with a link; text and images may not be copied. This is general practice, not legal advice.

## Drafts for your review

**PSA Region 7**
> For the Cebu City consumer price index (2018=100) in 2026: (1) which items drove the rise in "vegetables, tubers, plantains, cooking bananas and pulses"? (2) the index for actual rentals shows no year-on-year change in any month; is that expected? (3) the water supply index rose about 70% year on year from June; what explains it? I also ask for the terms for republishing these series with attribution.

**Cebu City Health Department**
> I request dengue cases and deaths by morbidity week and barangay for 2024, 2025 and 2026, showing suspected, probable and confirmed separately, with no personal details, and whether the latest weeks are final.

## Not examined well enough

Internet connectivity, water and electricity access by household, migration, coastal condition, cycling, fitness gyms, climbing, volunteer organisations, student communities. Treat these as unresearched, not as absent.
