# Cebu Wrapped 2026

**How much of 2026 do you remember?** Eleven stories from Cebu, told from public records and news reports.

Most of the stories happened in Cebu City. Where a figure covers a wider area, the scene says so.
The project was called 6000 Wrapped until 23 December 2026; older documents still use that name.

## Where things are

| Need | File |
|---|---|
| Direction, narrative, voice | [docs/product/EDITORIAL_DIRECTION.md](docs/product/EDITORIAL_DIRECTION.md) |
| Story-by-story build specification and data needs | [docs/research/M1_STORY_SPECIFICATIONS.md](docs/research/M1_STORY_SPECIFICATIONS.md) |
| Why the stories are in sections, and the brownout findings | [docs/product/THEMATIC_REVISION_PLAN.md](docs/product/THEMATIC_REVISION_PLAN.md) |
| Colours, type, drawings, motion and sound | [docs/product/ART_DIRECTION.md](docs/product/ART_DIRECTION.md) |
| Frontend plan and dependencies | [docs/product/FRONTEND_PLAN.md](docs/product/FRONTEND_PLAN.md) |
| Evidence status of every candidate | [docs/research/M0_5_STORY_CATALOG.md](docs/research/M0_5_STORY_CATALOG.md) (first section) |
| Latest research findings | [docs/research/M2_ADDITIONAL_RESEARCH.md](docs/research/M2_ADDITIONAL_RESEARCH.md) |
| Numbers and their provenance | [docs/research/M1_VALIDATED_METRICS.md](docs/research/M1_VALIDATED_METRICS.md) |
| Data the site may use | `data/publication/` ([dictionary](docs/research/M1_DATA_DICTIONARY.md)) |
| Unresolved items | [docs/research/M1_OPEN_ISSUES.md](docs/research/M1_OPEN_ISSUES.md) |

## The site

A tap-through story in `site/`: a cover, eleven stories in four sections, and an ending, 32 screens in all. Nine stories open on a date and one detail,
and ask whether the reader remembers it; two ask for a guess; the answers light up near the end and never leave the browser tab. The
story of Binaliw has no question, sound or share image. Short entries on the rest of the year are at `#/other`, the
story as one page at `#/report`, and sources at `#/sources`. Barangay profile pages are served but not part of the story.

The version before this one (18 scenes) is kept in `docs/archive/site-18-scenes-2026-12-23.zip`.

```
cd site
npm install
npm run dev            # local preview while editing
npm run build          # type check, data tests, then a static site in site/dist
npm run check:visual   # after a build: every scene, control and sound, in Microsoft Edge (about a minute; BROWSER_CHANNEL=chrome for Chrome)
npm run og             # redraw the picture shown when the site is shared
```

Run the npm scripts from PowerShell or cmd. From Git Bash on this machine they fail with "node is not recognized".

To publish, set `VITE_SITE_URL` to the site's address before building, so that the share picture works.

## Refreshing the brownout count

`py -3.12 scripts/fetch_m8_power.py` saves new Visayan Electric notices, `py -3.12 scripts/parse_planned_outages.py` counts them, and
`py -3.12 scripts/build_publication.py` publishes the count. One test holds the current figure.

## Refreshing the price data

The ₱100 scale uses the PSA retail price tables saved in `data/research/raw/psa-retail-prices/`; replace those files with
the newer tables and update `RETAIL_DATE` in `scripts/build_publication.py`. The index figures are refreshed as below.

Price figures run to November 2026. After the December release:

1. The fetch scripts reuse saved responses, so first rename `data/research/raw/psa-openstat-cpi` (keep it as the
   November snapshot). Then run `py -3.12 scripts/fetch_cpi_2026.py` and `py -3.12 scripts/fetch_cpi_m1.py`.
2. Set `CPI_TABLE_DATE` in `scripts/build_publication.py` to PSA's new "last updated" date.
3. Run `py -3.12 scripts/analyze_cpi.py`, then `py -3.12 scripts/build_publication.py`.
4. Run `npm run build` in `site/`. The month range and labels follow the data. The build fails if a sentence in the
   chapter is no longer true, and one test lists the current headline figures to update by hand.
