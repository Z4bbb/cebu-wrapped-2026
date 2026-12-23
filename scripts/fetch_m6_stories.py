"""M6: save the pages behind "On paper, on the street" (the January plans, trash, the bus lane, the flood, housing, the skatepark, Pride).

One plain request per page; one site is asked for one page at a time. Refusals are recorded and left alone. Pages already saved are not fetched again.
"""
import collections, concurrent.futures, datetime, json, pathlib, sys, time, urllib.parse, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "data/research/raw/web/m6"
WEB.mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8")
FREEMAN, SUN, MT = "https://www.philstar.com/the-freeman/cebu-news/2026/", "https://www.sunstar.com.ph/cebu/", "https://www.manilatimes.net/2026/"
WB = "https://documents1.worldbank.org/curated/en/"
PAGES = {
    "plans": FREEMAN + "01/08/2499546/mayor-archival-unveils-19-big-projects-2026",
    "hospital-floors": SUN + "3-floors-prepared-for-patients",
    "hospital-target": MT + "07/19/regions/archival-affirms-ccmc-completion-this-year-despite-audit-findings-and-construction-issues/2386985",
    "solar-lights": "https://www.philstar.com/cebu-news/2026/06/25/2537719/city-government-installing-solar-powered-street-lights",
    "mcwd-leaks": FREEMAN + "06/22/2536931/mcwd-launches-leak-pressure-monitoring-",
    "mcwd-losses": SUN + "mcwd-vows-to-reduce-water-losses",
    "lorega": SUN + "lorega-projects-decays",
    "relocation": SUN + "cebu-city-struggles-to-relocatefamilies-year-after-typhoon-tino",
    "pitos": SUN + "cebu-revives-pit-os-housing-project",
    "wires": "https://www.philstar.com/bansa/2026/06/10/2534195/city-revives-spaghetti-wire-eradication",
    "tino-shelter": SUN + "typhoon-tino-survivors-rebuildhomes-amid-relocation-site-delays",
    "waste-share": FREEMAN + "11/27/2572985/refusing-cebu-citys-garbage-landfill-permit-review-sought",
    "binaliw-refuses": SUN + "binaliw-landfill-rejects-garbage-from-cebu-city",
    "trash-61": SUN + "cebu-city-trash-crisis-why-your-garbage-is-traveling-61-kilometers-away",
    "segregated-srp": FREEMAN + "08/07/2547617/segregated-waste-still-ends-srp",
    "school-waste": SUN + "school-waste-program-diverts-35-tons",
    "trash-cash": "https://businessmirror.com.ph/2026/12/22/cebu-students-turn-trash-into-cash/",
    "waste-cost": SUN + "garbage-disposal-costs-hit-p1b-after-landfill-collapse",
    "brt-isr": WB + "099093026094537032/pdf/P119343-457ef782-9c04-4074-9d62-e8009f7bd59b.pdf",
    "brt-restructuring": WB + "099051426000554629/pdf/P119343-3d51f111-781a-42d5-b5c5-4b22d0092b56.pdf",
    "brt-lanes": SUN + "cebu-mayor-opening-cbrt-lanes-to-jeepneys-is-easing-traffic",
    "flood-freeman": FREEMAN + "07/31/2546029/flooding-worse-tino-heavy-rains-swamp-metro",
    "flood-why": SUN + "why-does-cebu-city-flood-so-quickly",
    "flood-projects": SUN + "shrinking-rivers-fuel-city-floods",
    "flood-mt": MT + "08/01/regions/cebu-city-hit-by-severe-flooding/2396282",
    "wage": "https://nwpc.dole.gov.ph/central-visayas-workers-to-receive-wage-hike-effective-october-14-2026/",
    "jeepneys": FREEMAN + "04/07/2519242/amid-fuel-hikes-weak-demand-public-transport-shrinks-40-percent",
    "commuters": "https://www.rappler.com/philippines/visayas/cebu-commuters-struggle-higher-fare-oil-price-hikes/",
    "pride": FREEMAN + "07/05/2539979/cebus-grand-pride-parade-draws-over-20000-participants",
    "skate-2026": FREEMAN + "08/24/2551386/mayor-revives-task-force-skatepark",
    "skate-promise": "https://www.rappler.com/newsbreak/in-depth/cebu-city-promised-margielyn-didal-skatepark-nowhere-to-be-found/",
    "skate-2018": "https://www.philstar.com/the-freeman/cebu-news/2018/09/06/1849161/proposed-skatepark-hits-snag-council",
    "skate-2023": "https://www.philstar.com/the-freeman/cebu-news/2023/09/26/2299114/cebus-skateboarders-thrive-proper-skate-park-remains-dream",
    "pickle-church": "https://cebu.bomboradyo.com/planong-pagtukod-og-pickle-ball-court-likod-sa-simbahan-sa-mabolo-gikwestiyon-sa-mga-parokyano/",
    "pickle-cost": SUN + "as-pickleball-booms-in-cebu-so-do-the-costs",
    "night-open": "https://www.sunstar.com.ph/amp/story/cebu/mayor-of-the-night-hub-begins-operations",
    "night-fine": "https://www.philstar.com/nation/2026/10/30/2566642/cebu-city-mayor-fined-over-night-market-operation",
    "run-ecyy": "https://www.sunstar.com.ph/superbalita-cebu/ecyy-community-run-mihiusa-sa-komunidad-sa-runners-sa-sugbo",
    "seniors": SUN + "cebu-seniors-step-up-for-active-aging",
    "cviraa": "https://www.sunstar.com.ph/cebu/ni%C3%B1os-keep-cviraa-title",
    "arena": "https://en.wikipedia.org/wiki/SM_Seaside_Cebu_Arena",
}
PAGES.update(dict(a.split("=", 1) for a in sys.argv[1:]))
LOG = WEB / "_fetch_log.json"
log = {e["id"]: e for e in json.loads(LOG.read_text("utf-8"))} if LOG.exists() else {}


def site(items):
    out = []
    for pid, url in items:
        f = WEB / f"{pid}{'.pdf' if '/pdf/' in url else '.html'}"
        if f.exists():
            continue
        try:
            r = requests.get(url, headers={"User-Agent": "civic-data-research/0.1"}, timeout=45)
            status = str(r.status_code)
            if r.ok:
                f.write_bytes(r.content)
        except requests.RequestException as e:
            status = type(e).__name__
        out.append({"id": pid, "url": url, "http_status": status, "saved": f.exists(), "retrieved": datetime.date.today().isoformat()})
        print(pid, status, flush=True)
        time.sleep(1.5)
    return out


hosts = collections.defaultdict(list)
for pid, url in PAGES.items():
    hosts[urllib.parse.urlparse(url).netloc].append((pid, url))
with concurrent.futures.ThreadPoolExecutor(8) as pool:
    for done in pool.map(site, hosts.values()):
        log.update({e["id"]: e for e in done})
LOG.write_text(json.dumps(list(log.values()), indent=1), encoding="utf-8")
