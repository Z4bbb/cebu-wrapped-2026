# M1: Open issues

## Needs your decision before release

1. **PSA reuse terms** have not been reviewed. Read them before publishing PSA-derived charts.
2. **NOAH hazard data is ODbL.** Publishing the barangay table means attribution and share-alike on that derived database.
   Accept, or drop the hazard fields.

## Recheck close to release

| Item | Trigger |
|---|---|
| December 2026 CPI and full-year figures | PSA release, expected early January 2027 |
| Dengue year-end total and a same-period 2025 figure | DOH-7 or city release |
| Binaliw investigation findings, charges, landfill operating status | New reporting or DENR publication |
| All press URLs | Confirm still live; corrections issued |

## Unresolved data problems

| Issue | Effect | Handling |
|---|---|---|
| City CPI rent index flat | All-items figure may understate or overstate | Caveat; no rent claims |
| City CPI water index +70% in one step | Adds about 0.6 points | Caveat; no water claims |
| Bottom-30 LPG and electricity weights implausible | 10.6% unreliable as a headline | Withheld |
| Cogon Ramos population swing | Its change rank is meaningless | Flagged |
| Very small barangay areas | Extreme densities | Caveat |
| No rain reading from the hills for 30 July | The gauge may understate it | City gauge reading found; story used with this limit |
| Mactan NOAA daily record ends August 2025 | No independent gauge check | Recorded |
| MGB flood layer has no licence | Cannot publish it | Not used |

## Not done

- No frontend, database or deployment work.
- No city-wide hazard share is precomputed (needs area weighting).
- No year-long set of Visayan Electric or MCWD advisories was collected, so no outage totals.
- `barangays.geojson` is simplified for display only; calculate from the processed file.

## Added 2026-12-23 (four-chapter edition)

- Resolved: `PWR-04` and `PWR-05` now cite a free Cebu Daily News report, not a Manila Times article marked as not free.
  Two archived running items (S10 and S20 in M3) are still marked that way.
- Confirm when in-person classes resumed after 21 September.
- Chapter 4's evidence is from January, and the chapter now says so. No December crowd count was found.

## Added 2026-12-23 (tap-through rebuild)

- OpenStreetMap's boulevard line is ODbL: credited on the site, but the share-alike terms on `places.json` are unreviewed.
- "Up to 80 days" of brownouts in 2027 is for Cebu, wider than the city, from an official's presentation.
- No list of the places affected on 11 November was found, so only 12 October is on the water map.
- No production address yet; the share picture needs `VITE_SITE_URL`.
- Not tested with a screen reader, on a real phone, in Safari or in Firefox. Sounds were measured, not judged by ear.

## Added 2026-12-23 (on paper, on the street)

- **Recheck every plan before release.** `PLANS` in `scripts/build_publication.py` states what reports said by 23 December.
- No report either way was found on the SRP park or the barangay rain tanks.
- The waste study itself was not found; 14.5% is a councilor's account.
- The report on Pride gives 81 barangays; the city has 80. No list was published.
- The scene on Margielyn Didal names a public athlete for public events only.
- Mayor's Cup, night market dates and the July skatepark resolution were seen only in search results, so they are not used.
