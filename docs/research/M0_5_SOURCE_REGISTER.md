# M0.5 source register

New sources investigated on 2026-12-23. M0 sources S01-S26 stay in [DATA_SOURCE_REGISTER.md](DATA_SOURCE_REGISTER.md).

- Files: data in `data/research/raw/` (`psa-openstat-cpi/`, `m05/`), page copies in `data/research/raw/web/` with `_fetch_log.json`. All ignored by Git. Checksums in `source-manifest.json`.
- Level: **A** pulled by script, **B** original page opened, **C** search summary only.
- **Retrieval date** for every row: 2026-12-23 (OSM database timestamp 2026-12-22 16:21 UTC).
- **Press defaults**, unless a row says otherwise: HTML, collected by hand or one request per page, irregular updates, publisher copyright (cite and link; do not reuse text or photos), type "news report relaying a named source".

## Data sources

| ID | Source and type | URL | Format, access | Coverage, period | Published / updated | Licence | Limits |
|---|---|---|---|---|---|---|---|
| N01 | PSA OpenSTAT CPI 2018=100, all households and bottom 30%. Official. **A** | https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2M/PI/ (tables 0012M4ACP22, ACP23, 0022M4ABIR1, ABIR2) | JSON API, downloadable | Cebu City and Philippines, Jan 2019 to Nov 2026 | 2026-12-04; monthly | Reuse terms not reviewed | Index, not price levels; city rent and water series look implausible |
| N06 | Open-Meteo archive and air quality. Model. **A** | https://open-meteo.com/en/docs/historical-weather-api · https://open-meteo.com/en/docs/air-quality-api | JSON API | One point; weather 2000 to 2026-12-20, PM2.5 2024 on | Daily | CC BY 4.0; the free API is for non-commercial use (from general knowledge, check) | Misses local downpours |
| N15 | OpenStreetMap via Overpass. Crowdsourced. **A** | https://overpass-api.de/api/interpreter | JSON API | Cebu City, snapshot 2026-12-22; 1 January counts 2019-2026 | Continuous | ODbL 1.0 (derived CSV must be offered under it) | Uneven coverage; history reflects mapping |

The ohsome history API was tried and not used: the version called has been retired.

## Press and agency pages

| ID | Topic | Level | URL | Period | Published | Note |
|---|---|---|---|---|---|---|
| N02 | Binaliw toll | B | https://newsinfo.inquirer.net/2169759/search-ends-at-cebu-city-landfill-death-toll-climbs-to-36 | 8-18 Jan 2026 | Jan 2026 | |
| N03 | Disposal cost | B | https://www.sunstar.com.ph/cebu/seares-cebu-city-governmentspends-on-garbage-disposal-p42m-p45m-daily-up-from-p21m-daily-before-cost-to-hit-hundredsof-millions-raised-to-p1b-p2b-annually-coa-flags-vm-osmena-laments-p13b-shortfall-as-city-debts-exceed-ready-cash | 2026 | 2026 | Opinion column |
| N04 | Dengue | B | https://www.sunstar.com.ph/cebu/cebu-city-province-report-sharp-rise-in-dengue-cases · https://cebudailynews.inquirer.net/752130/cebu-city-dengue-cases-climb-12-to-1228-10-deaths-logged | to 5 Sep; to 18 Jul | Sep, Jul 2026 | City Health Department figures |
| N05 | Poverty | B | https://pia.gov.ph/news/c-visayas-family-poverty-at-8-7-in-2025/ (2026-11-25, government news agency) · https://www.philstar.com/the-freeman/cebu-news/2024/12/18/2408226/fewer-poor-families-cebu-2023-psa | 2025, 2023 | 2026, 2024 | PIA page read with a fetch tool; it refused the script's request |
| N07 | 30 July flood | B | https://www.manilatimes.net/2026/08/01/regions/cebu-city-hit-by-severe-flooding/2396282 | 30 Jul | 1 Aug 2026 | |
| N08 | Brownouts | B / C | https://cebudailynews.inquirer.net/764153/cebu-faces-longer-brownouts-as-visayas-power-shortage-worsens (B) · https://businessmirror.com.ph/2026/05/14/visayan-grid-under-red-alert-as-power-plant-outages-trigger-rotational-brownouts-in-cebu/ (C, refused) | May, Sep | 2026 | |
| N09 | Jeepney fares | B | https://www.philstar.com/the-freeman/cebu-news/2026/09/29/2559748/nationwide-transport-strike-proceeds-puv-fare-hike-takes-effect | from 28 Sep | 29 Sep 2026 | |
| N10 | Heat index | B | https://www.sunstar.com.ph/cebu/cebu-heat-index-reaches-41c-on-monday | Aug | Aug 2026 | PAGASA Mactan |
| N11 | Water | B | https://tribune.net.ph/2026/12/06/metro-cebu-faces-steep-surface-water-drop · https://www.philstar.com/the-freeman/cebu-news/2026/03/28/2517432/mcwd-implement-last-10-tranche-rate-hike | forecast 2027; Apr 2026 | Dec, Mar 2026 | MCWD |
| N12 | Haze | C | https://www.rappler.com/philippines/visayas/haze-metro-cebu-denr/ | Sep | 2026 | Page saved; figure not found in it |
| N14 | Sinulog | B | https://www.gmanetwork.com/news/topstories/regions/973407/sinulog-2026-crowd-hits-5-2m-over-100-persons-fainted/story/ | 18 Jan | Jan 2026 | Official estimate |
| N16 | Café chain | B | https://www.philstar.com/cebu-business/2026/05/27/2530851/homegrown-chain-expands-local-coffee-demand-rises | May | 27 May 2026 | |
| N17 | Pickleball | B | https://cebupickleballcourts.com/category/cebu-city/ (community directory) · https://cebudailynews.inquirer.net/768490/cebu-gets-a-new-pickleball-spot-with-a-view-at-bai-hotel-cebu | listings to Jul; 19 Sep | 2026 | Directory: no licence, unvalidated |
| N18 | Race calendar | B | https://www.ahotu.com/calendar/running/cebu-city-0700000000-phl (commercial) | 2026 | rolling | Read with a fetch tool; refused the script. Check terms; prefer organiser pages |
| N19 | Community runs | B | https://www.philstar.com/the-freeman/cebu-sports/2026/06/22/2536924/community-runs-keep-thriving-cebu | 2026 | 22 Jun 2026 | |
| N20 | Tourist arrivals | B | https://cebudailynews.inquirer.net/786825/cebu-hosted-3-78m-of-central-visayas-4-49m-tourist-arrivals-in-2026 | Jan-Sep | 20 Nov 2026 | DOT-7 presentation |
| N21 | Labour | B | https://rsso07.psa.gov.ph/content/2025-annual-provincial-labor-market-statistics-cebu-including-highly-urbanized-cities-hucs (official) | 2024-2025 | 19 May 2026 | Read with a fetch tool; refused the script |
| N22 | Arena | C | https://tribune.net.ph/2026/10/05/concerts-lift-sm-property-traffic-as-venue-visits-surge-52-2 | 2026 | Oct 2026 | |
| N23 | BRT | B | https://www.bworldonline.com/the-nation/2026/03/12/736053/cebu-brt-begins-partial-operations/ | Mar | 12 Mar 2026 | |
| N24 | Classrooms | B | https://www.philstar.com/the-freeman/cebu-news/2026/08/20/2550542/more-classrooms-eyed-cebu-city | 2026 | 20 Aug 2026 | |
| N25 | Rabies | B | https://www.sunstar.com.ph/cebu/cebu-city-records-first-human-rabies-death-amid-critical-vaccine-shortage | 2026 | 2026 | |
| N26 | Crashes | B | https://www.philstar.com/banat/balita/2026/05/09/2526607/aksidente-sa-kadalanan-sa-cebu-city-nisaka (Cebuano) | to about May | 9 May 2026 | Conflicts with other totals |
| N27 | Fires | B | https://cebu.bomboradyo.com/fire-incidents-sukad-enero-hangtud-septyembre-2026-mas-ubos-kompara-sa-miaging-tuig/ (Cebuano) | Jan-Sep | 2026 | Comparison doubtful |
| N28 | Airport | B | https://www.sunstar.com.ph/cebu/mcia-passenger-traffic-hits-825m-in-first-eight-months-of-2026 | Jan-Aug | 2026 | Lapu-Lapu City |

## Seen and not used

| Source | Why |
|---|---|
| ilovepickleball.com city page | Declares a text-and-data-mining reservation and "noai". It was opened once during research; its listings are not used or stored |
| Developer and renter-guide pages (prices, rents, tariffs) | Commercial estimates that disagree |
| Facebook groups and pages | Not collected |
| Tripadvisor, Yelp café lists | Commercial listings with reuse restrictions; not scraped |
| Crime "safety score" sites | Untraceable figures |

## Not accessed or not inspected

`cebucity.gov.ph`, `psa.gov.ph`, `nhfr.doh.gov.ph` and `apps.dpwh.gov.ph` refused automated access in M0 and were not retried. PAGASA station data, NGCP and Visayan Electric advisories, DENR-EMB bulletins, DTI, DepEd and data.gov.ph were not inspected directly. No claim is made about what they hold. eFOI was not rechecked in M0.5.

## Added for 6000 Wrapped (retrieved 2026-12-23)

Press defaults above apply. Level B. Findings and limits: [M2_ADDITIONAL_RESEARCH.md](M2_ADDITIONAL_RESEARCH.md).

| ID | Topic | Page id and URL |
|---|---|---|
| N29 | Grid alerts and brownouts | [pw-count](https://powerphilippines.com/visayas-logs-123-grid-alerts-in-2026-as-doe-eyes-2028-supply-relief/) · [pw-sunstar](https://www.sunstar.com.ph/cebu/rolling-blackouts-hit-parts-of-cebu) · [pw-187](https://cebudailynews.inquirer.net/758032/another-wave-of-rolling-brownouts-hits-187-areas-in-metro-cebu) · [pw-sep08](https://www.manilatimes.net/2026/09/08/regions/doe-aims-to-stabilize-visayas-power-grid-by-october/2419940) · [pw-sep](https://cebudailynews.inquirer.net/764153/cebu-faces-longer-brownouts-as-visayas-power-shortage-worsens) |
| N30 | Water | [water-leak](https://www.philstar.com/the-freeman/cebu-news/2026/10/12/2562606/leak-prompts-water-interruption) |
| N31 | Getting around | [wk-city](https://www.philstar.com/the-freeman/cebu-news/2026/04/08/2519523/city-hall-adopts-4-day-work-week-setup) · [brt-mb](https://mb.com.ph/2026/05/18/inside-the-delays-and-shrinking-ambitions-of-cebus-decade-old-brt-project) |
| N32 | Pickleball | [pb-cityopen](https://cebudailynews.inquirer.net/786854/cebu-city-pickleball-open-2026-draws-760-players-in-inaugural-staging) · [pb-launch](https://www.philstar.com/the-freeman/cebu-sports/2026/05/15/2528110/cebu-pickleball-open-tournament-launched) · [pb-open](https://www.sunstar.com.ph/cebu/1st-cebu-pickleball-open-tourney-set) · [pb-home](https://www.philstar.com/sports/2026/03/06/2512323/pickleball-homecoming-cebu) · [pb-costs](https://www.sunstar.com.ph/cebu/as-pickleball-booms-in-cebu-so-do-the-costs) · [pb-bai2](https://www.sunstar.com.ph/cebu/a-literal-cooler-way-to-play-pickleball-in-cebus-first-air-conditioned-courts) |
| N33 | Marathon | [marathon](https://cebudailynews.inquirer.net/683775/cebu-marathon-2026-attracts-11529-runners) · [marathon-medal](https://cebudailynews.inquirer.net/687128/cebu-marathon-2026-medal-delay-a-damper-for-runners) |
| N34 | Cafés | [cafe-247](https://www.philstar.com/the-freeman/cebu-business/2026/10/14/2563148/demand-grows-late-night-spots-vietnamese-coffee-chain-opens-247-outlet-cebu) · [cafe-boom](https://www.sunstar.com.ph/cebu/coffee-boom-drives-caf%C3%A9-expansion) · [cafe-chains](https://www.sunstar.com.ph/cebu/coffee-chains-expand-as-landlords-seek-repeat-retail-traffic) |
| N35 | ASEAN days | [asean-holiday](https://cebudailynews.inquirer.net/724732/asean-holiday-what-cebu-areas-have-no-work-on-may-6-to-8) |
| N36 | Garbage follow-up | [gb-61km](https://www.sunstar.com.ph/cebu/cebu-city-trash-crisis-why-your-garbage-is-traveling-61-kilometers-away) · [gb-dec](https://www.philstar.com/nation/2026/12/01/2573813/council-trims-p25m-garbage-fund) |

## M3 additions (2026-12-23)

Running events and Reclub: see the source register in [M3](M3_MARATHON_AND_RECLUBS_RESEARCH.md#f-source-register).
