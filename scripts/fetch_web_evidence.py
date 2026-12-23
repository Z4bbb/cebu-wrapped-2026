"""Save a local copy of each cited web page and print the sentences that carry the cited figures.

One plain request per page. Pages that refuse automated access are recorded and left alone.
Copies stay in data/research/raw/web/ (ignored by Git) and are not for redistribution.
"""
import csv, datetime, html, json, pathlib, re, sys, time, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "data/research/raw/web"
WEB.mkdir(exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8")

PAGES = [  # id, url, pattern that locates the figure
    ("binaliw", "https://newsinfo.inquirer.net/2169759/search-ends-at-cebu-city-landfill-death-toll-climbs-to-36", r"\b36\b"),
    ("sinulog", "https://www.gmanetwork.com/news/topstories/regions/973407/sinulog-2026-crowd-hits-5-2m-over-100-persons-fainted/story/", r"5\.2|million"),
    ("dengue", "https://www.sunstar.com.ph/cebu/cebu-city-province-report-sharp-rise-in-dengue-cases", r"2,456|1,516|\b20 deaths|65"),
    ("dengue-jul", "https://cebudailynews.inquirer.net/752130/cebu-city-dengue-cases-climb-12-to-1228-10-deaths-logged", r"1,228|Guadalupe"),
    ("flood-jul", "https://www.manilatimes.net/2026/08/01/regions/cebu-city-hit-by-severe-flooding/2396282", r"16 |area|barangay"),
    ("heat", "https://www.sunstar.com.ph/cebu/cebu-heat-index-reaches-41c-on-monday", r"43"),
    ("haze", "https://www.rappler.com/philippines/visayas/haze-metro-cebu-denr/", r"AQI|Indonesia|Sumatra"),
    ("brownout-may", "https://businessmirror.com.ph/2026/05/14/visayan-grid-under-red-alert-as-power-plant-outages-trigger-rotational-brownouts-in-cebu/", r"May 13|brownout|MW"),
    ("brownout-sep", "https://cebudailynews.inquirer.net/764153/cebu-faces-longer-brownouts-as-visayas-power-shortage-worsens", r"hour|shortage"),
    ("water-2027", "https://tribune.net.ph/2026/12/06/metro-cebu-faces-steep-surface-water-drop", r"43,000|MLD|February"),
    ("water-rate", "https://www.philstar.com/the-freeman/cebu-news/2026/03/28/2517432/mcwd-implement-last-10-tranche-rate-hike", r"10 percent|P23|12"),
    ("fares", "https://www.philstar.com/the-freeman/cebu-news/2026/09/29/2559748/nationwide-transport-strike-proceeds-puv-fare-hike-takes-effect", r"P14|P13|P17|P15"),
    ("cbrt", "https://www.bworldonline.com/the-nation/2026/03/12/736053/cebu-brt-begins-partial-operations/", r"2\.38|March 13|34,000|17 "),
    ("airport", "https://www.sunstar.com.ph/cebu/mcia-passenger-traffic-hits-825m-in-first-eight-months-of-2026", r"8\.25|million"),
    ("waste", "https://www.sunstar.com.ph/cebu/seares-cebu-city-governmentspends-on-garbage-disposal-p42m-p45m-daily-up-from-p21m-daily-before-cost-to-hit-hundredsof-millions-raised-to-p1b-p2b-annually-coa-flags-vm-osmena-laments-p13b-shortfall-as-city-debts-exceed-ready-cash", r"P4\.2|P2\.1|496"),
    ("rabies", "https://www.sunstar.com.ph/cebu/cebu-city-records-first-human-rabies-death-amid-critical-vaccine-shortage", r"1,400|16,000|170,000|first"),
    ("classrooms", "https://www.philstar.com/the-freeman/cebu-news/2026/08/20/2550542/more-classrooms-eyed-cebu-city", r"classroom"),
    ("fire", "https://cebu.bomboradyo.com/fire-incidents-sukad-enero-hangtud-septyembre-2026-mas-ubos-kompara-sa-miaging-tuig/", r"195|277"),
    ("pickleball-bai", "https://cebudailynews.inquirer.net/768490/cebu-gets-a-new-pickleball-spot-with-a-view-at-bai-hotel-cebu", r"September|three"),
    ("cafes-bos", "https://www.philstar.com/cebu-business/2026/05/27/2530851/homegrown-chain-expands-local-coffee-demand-rises", r"200|1996"),
    ("runs", "https://www.philstar.com/the-freeman/cebu-sports/2026/06/22/2536924/community-runs-keep-thriving-cebu", r"run"),
    ("poverty-2025", "https://pia.gov.ph/news/c-visayas-family-poverty-at-8-7-in-2025/", r"2\.6|Cebu City"),
    ("poverty-2023", "https://www.philstar.com/the-freeman/cebu-news/2024/12/18/2408226/fewer-poor-families-cebu-2023-psa", r"5\.3"),
    ("labour-2025", "https://rsso07.psa.gov.ph/content/2025-annual-provincial-labor-market-statistics-cebu-including-highly-urbanized-cities-hucs", r"Cebu City"),
    ("tourism", "https://cebudailynews.inquirer.net/786825/cebu-hosted-3-78m-of-central-visayas-4-49m-tourist-arrivals-in-2026", r"1,108,910|1,186,819"),
    ("pickleball-dir-b", "https://cebupickleballcourts.com/category/cebu-city/", r"courts"),
    ("running-calendar", "https://www.ahotu.com/calendar/running/cebu-city-0700000000-phl", r"2026"),
    ("crashes", "https://www.philstar.com/banat/balita/2026/05/09/2526607/aksidente-sa-kadalanan-sa-cebu-city-nisaka", r"3,532"),
    # M1
    ("binaliw-dromic", "https://dromic.dswd.gov.ph/wp-content/uploads/2026/01/DSWD-DROMIC-Report-2-on-the-Landfill-Landslide-Incident-in-Brgy.-Binaliw-City-of-Cebu-as-of-22-January-2026-6PM-1.pdf", r"affected|fatalit|dead|injur|concluded|famil|assistance"),
    ("binaliw-mgb", "https://cebudailynews.inquirer.net/687543/rains-engineering-failure-among-possible-causes-of-binaliw-landfill-landslide-says-mgb-7", r"saturat|geotechnical|location|preliminary|MGB"),
    ("binaliw-closed", "https://www.gmanetwork.com/news/topstories/regions/973233/cebu-landfill-landslide-victims-now-all-accounted-for-with-last-missing-body-found/story/", r"36|accounted|18"),
    ("binaliw-30days", "https://cebudailynews.inquirer.net/694659/binaliw-landfill-tragedy-30-days-of-grief-after-36-deaths", r"36|employee|worker|investigat|compensation"),
    ("binaliw-denr", "https://www.philstar.com/the-freeman/cebu-news/2026/01/13/2500628/senate-probe-landfills-denr-7-closes-binaliw-facility", r"cease|DENR|Senate"),
    ("binaliw-lifted", "https://www.sunstar.com.ph/cebu/denr-lifts-binaliw-landfill-cdo-but-cebu-city-cannot-dump-garbage-there-yet", r"lift|cease|500|tons"),
    ("waste-hauling", "https://www.philstar.com/the-freeman/cebu-news/2026/11/27/2572985/refusing-cebu-citys-garbage-landfill-permit-review-sought", r"Aloguinsan|tons|Binaliw|resume"),
    ("dengue-nov", "https://tribune.net.ph/2026/11/24/central-visayas-dengue-deaths-hit-119", r"Cebu City|4,732|DOH|November 14"),
    ("dengue-nov-b", "https://businessmirror.com.ph/2026/11/23/central-visayas-logs-21357-dengue-cases-119-deaths/", r"Cebu City|4,732"),
    ("dengue-2025", "https://www.gmanetwork.com/regionaltv/news/110228/dengue-cases-in-cebu-city-drop-but-7-deaths-logged/story/", r"1,516|seven|September"),
    ("dengue-jul-b", "https://www.sunstar.com.ph/cebu/dengue-cases-in-cebu-city-top-1200-deaths-reach-10-2", r"1,093|1,228|Guadalupe|barangay"),
    ("sinulog-37", "https://newsinfo.inquirer.net/2169761/tagbilaran-makes-historic-debut-at-sinulog-2026", r"contingent"),
    ("sinulog-list", "https://www.sinulogfoundationinc.com/sinulog-2026-grand-parade-participants/", r"contingent|Contingent|Guest"),
    ("sinulog-40", "https://www.sunstar.com.ph/cebu/tagbilaran-toledo-emerged-winners-in-sinulog-grand-parade-2026", r"contingent"),
    ("sinulog-trash", "https://www.sunstar.com.ph/cebu/archival-calls-sinulog-2026-successful-but-flags-sanitation-restroom-woes", r"tons|garbage|restroom"),
    ("sinulog-hotels", "https://cebudailynews.inquirer.net/686622/cebu-city-hotels-now-90-booked-for-sinulog-weekend", r"90|occupan|booked"),
    ("flood-cdn", "https://cebudailynews.inquirer.net/752239/cebu-city-flooding-submerges-roads-strands-commuters-prompts-rescues", r"mm|millimet|radar|gauge|rescue|barangay"),
    ("flood-pagasa", "https://cebudailynews.inquirer.net/752243/sudden-heavy-rains-in-cebu-may-continue-through-august-pagasa", r"mm|millimet|thunderstorm|radar|gauge"),
    ("flood-freeman", "https://www.philstar.com/the-freeman/cebu-news/2026/08/01/2546251/early-class-dismissalsin-metro-cebu-cities", r"mm|millimet|1:30|flood"),
    ("flood-sunstar", "https://www.sunstar.com.ph/cebu/9-olympic-sized-pools-of-rain-swamp-cebu-city", r"mm|millimet|drain|rain|DPWH"),
    ("flood-guadalupe", "https://www.sunstar.com.ph/cebu/floodwaters-trap-families-in-guadalupe-rescue-teams-dispatched", r"Dakit|strand|famil"),
    ("flood-why", "https://www.sunstar.com.ph/cebu/why-does-cebu-city-flood-so-quickly", r"drain|tide|river|siltation|urban"),
    ("cpi-press-nov", "https://www.sunstar.com.ph/cebu/transport-food-ease-cebu-inflation-in-nov", r"Cebu City|8\.5"),
    # M2
    ('pw-days', 'https://tribune.net.ph/2026/09/15/visayas-grid-under-yellow-and-red-alerts-battery-storage-proposed-to-ease-crisis', r'134|alert days|yellow alerts|red alerts'),
    ('pw-count', 'https://powerphilippines.com/visayas-logs-123-grid-alerts-in-2026-as-doe-eyes-2028-supply-relief/', r'123|alerts|DOE'),
    ('pw-187', 'https://cebudailynews.inquirer.net/758032/another-wave-of-rolling-brownouts-hits-187-areas-in-metro-cebu', r'187|Cebu City|Visayan Electric|hour'),
    ('pw-may', 'https://cebudailynews.inquirer.net/732464/metro-cebu-braces-for-2nd-day-of-rotational-brownouts', r'Visayan Electric|Cebu City|rotational|barangay'),
    ('pw-may14', 'https://www.philstar.com/the-freeman/cebu-news/2026/05/14/2527837/visayas-grid-red-alert', r'red alert|Visayan Electric|rotational'),
    ('pw-nov', 'https://www.manilatimes.net/2026/11/24/news/yellow-red-alerts-up-anew-for-visayas-grid/2476747', r'red alert|yellow|MW'),
    ('wk-city', 'https://www.philstar.com/the-freeman/cebu-news/2026/04/08/2519523/city-hall-adopts-4-day-work-week-setup', r'four-day|4-day|energy|fuel'),
    ('wk-sep', 'https://www.manilatimes.net/2026/09/26/regions/cebu-govt-reinstates-4-day-workweek-to-cut-energy-use/2433098', r'four-day|brownout|power|Cebu City'),
    ('water-leak', 'https://www.philstar.com/the-freeman/cebu-news/2026/10/12/2562606/leak-prompts-water-interruption', r'leak|interrupt|Tisa|barangay|MCWD'),
    ('water-jaclupan', 'https://cebudailynews.inquirer.net/728173/mcwd-weaker-water-supply-in-metro-cebu-as-jaclupan-output-drops', r'Jaclupan|cubic|households|supply'),
    ('asean-pco', 'https://pco.gov.ph/news_releases/cebu-ready-for-asean-summit-security-traffic-plans-in-place/', r'ASEAN|May|Cebu'),
    ('asean-holiday', 'https://cebudailynews.inquirer.net/724732/asean-holiday-what-cebu-areas-have-no-work-on-may-6-to-8', r'Proclamation|May 6|Cebu City'),
    ('marathon', 'https://cebudailynews.inquirer.net/683775/cebu-marathon-2026-attracts-11529-runners', r'11,529|12,275|countr|organi'),
    ('marathon-medal', 'https://cebudailynews.inquirer.net/687128/cebu-marathon-2026-medal-delay-a-damper-for-runners', r'medal|runner'),
    ('pb-open', 'https://www.sunstar.com.ph/cebu/1st-cebu-pickleball-open-tourney-set', r'pickleball|June|pairs|Net and Paddle'),
    ('pb-launch', 'https://www.philstar.com/the-freeman/cebu-sports/2026/05/15/2528110/cebu-pickleball-open-tournament-launched', r'pickleball|sport|June'),
    ('pb-bai2', 'https://www.sunstar.com.ph/cebu/a-literal-cooler-way-to-play-pickleball-in-cebus-first-air-conditioned-courts', r'court|first|Mandaue|Cebu City'),
    ('pb-home', 'https://www.philstar.com/sports/2026/03/06/2512323/pickleball-homecoming-cebu', r'Cebu|pickleball|player'),
    ('cafe-boom', 'https://www.sunstar.com.ph/cebu/coffee-boom-drives-caf%C3%A9-expansion', r'caf|coffee|seat|expan'),
    ('cafe-chains', 'https://www.sunstar.com.ph/cebu/coffee-chains-expand-as-landlords-seek-repeat-retail-traffic', r'coffee|store|Cebu|lease'),
    ('cafe-247', 'https://www.philstar.com/the-freeman/cebu-business/2026/10/14/2563148/demand-grows-late-night-spots-vietnamese-coffee-chain-opens-247-outlet-cebu', r'24|Mango|outlet|Cebu'),
    ('gb-61km', 'https://www.sunstar.com.ph/cebu/cebu-city-trash-crisis-why-your-garbage-is-traveling-61-kilometers-away', r'61|Aloguinsan|ton|cost|Binaliw'),
    ('gb-dec', 'https://www.philstar.com/nation/2026/12/01/2573813/council-trims-p25m-garbage-fund', r'P\\d|garbage|fund|haul'),
    ('brt-mb', 'https://mb.com.ph/2026/05/18/inside-the-delays-and-shrinking-ambitions-of-cebus-decade-old-brt-project', r'3,600|rider|passenger|2\\.38|kilomet'),
    ('half-year', 'https://cebudailynews.inquirer.net/742224/top-stories-of-the-first-half-of-2026-cdn-digital-special', r'Binaliw|flood|brownout|power|fuel|ASEAN|water|dengue'),
    ('pb-cityopen', 'https://cebudailynews.inquirer.net/786854/cebu-city-pickleball-open-2026-draws-760-players-in-inaugural-staging', r'760|380|Sports Commission|November'),
    ('pb-costs', 'https://www.sunstar.com.ph/cebu/as-pickleball-booms-in-cebu-so-do-the-costs', r'court|peso|P\\d|demand'),
    ('pw-aug13', 'https://cebudailynews.inquirer.net/756280/brace-for-brownouts-on-aug-13-red-alert-up-for-visayas-grid', r'Cebu City|Visayan Electric|red alert'),
    ('pw-sep08', 'https://www.manilatimes.net/2026/09/08/regions/doe-aims-to-stabilize-visayas-power-grid-by-october/2419940', r'130|two hours|Visayan Electric|hour|Kindica'),
    ('pw-sunstar', 'https://www.sunstar.com.ph/cebu/rolling-blackouts-hit-parts-of-cebu', r'Cebu City|Visayan Electric|hour|May|2026'),
    ('pw-mb', 'https://mb.com.ph/2026/05/14/rotational-brownouts-cripple-cebu', r'Cebu City|Visayan Electric|hour|customers'),
    ('pw-sep', 'https://cebudailynews.inquirer.net/764153/cebu-faces-longer-brownouts-as-visayas-power-shortage-worsens', r'two|hour|Visayan Electric'),
    ('run-zerohunger', 'https://cebudailynews.inquirer.net/752600/3500-runners-set-for-inaugural-governors-zero-hunger-run', r'3,500|2,500'),
    ('run-nustar', 'https://cebudailynews.inquirer.net/761292/inaugural-nustar-run-draws-over-3000-runners-to-cebu-coastal-route', r'3,000'),
    ('pb-venues', 'https://www.picklesportshub.com/pickleball-philippines-statistics', r'venues|directory|CC BY'),
    ('run-cim', 'https://www.manilatimes.net/2026/05/26/videos/watch-international-marathon-in-cebu/2351949', r'8,000|Marathon'),
]

log = []
for pid, url, pattern in PAGES:
    f = WEB / f"{pid}.{'pdf' if url.endswith('.pdf') else 'html'}"
    status = "200"
    if not f.exists():
        try:
            r = requests.get(url, headers={"User-Agent": "civic-data-research/0.1"}, timeout=60)
            status = str(r.status_code)
            if r.ok:
                f.write_bytes(r.content)
        except requests.RequestException as e:
            status = type(e).__name__
        time.sleep(2)
    hits = []
    if f.exists() and f.suffix == ".pdf":
        import pypdf
        text = " ".join(" ".join(p.extract_text() or "" for p in pypdf.PdfReader(f).pages).split())
        hits = [t for t in re.split(r"(?<=[.!?])\s+", text) if re.search(pattern, t) and 20 < len(t) < 400]
    elif f.exists():
        page = f.read_text("utf-8", "replace")
        blocks = re.findall(r'<p[^>]*>(.*?)</p>|"articleBody"\s*:\s*"(.*?)(?<!\\)"|<meta[^>]+(?:og:)?description[^>]+content="([^"]*)"', page, re.S)
        for block in blocks:
            text = html.unescape(re.sub(r"<[^>]+>", " ", " ".join(block)))
            for sentence in re.split(r"(?<=[.!?])\s+", " ".join(text.split())):
                if re.search(pattern, sentence) and 30 < len(sentence) < 320 and sentence not in hits:
                    hits.append(sentence)
    log.append({"id": pid, "url": url, "http_status": status, "saved": f.exists(),
                "matched_sentences": len(hits), "retrieved": datetime.date.today().isoformat()})
    print(f"\n## {pid} [{status}] {len(hits)}")
    for h in hits[:int(sys.argv[1]) if len(sys.argv) > 1 else 4]:
        print(" -", h)

(WEB / "_fetch_log.json").write_text(json.dumps(log, indent=1), encoding="utf-8")
