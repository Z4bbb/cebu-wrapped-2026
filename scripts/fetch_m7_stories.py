"""M7: save the pages behind the ten-chapter Cebu Wrapped 2026 (Sinulog, pickleball, March, the arena, the haze, board exams, other stories).

One plain request per page; one site is asked for one page at a time. Refusals are recorded and left alone. Pages already saved are not fetched again.
"""
import collections, concurrent.futures, datetime, json, pathlib, sys, time, urllib.parse, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "data/research/raw/web/m7"
WEB.mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8")
FREEMAN, SUN, MT = "https://www.philstar.com/the-freeman/cebu-news/2026/", "https://www.sunstar.com.ph/cebu/", "https://www.manilatimes.net/2026/"
PAGES = {
    "sinulog-early": SUN + "sinulog-2026-wraps-up-early-drawing-52m-spectators",
    "strike-1": MT + "03/19/regions/cebu-city-transport-strike-triggers-calls-for-government-action/2303711",
    "strike-2": SUN + "transport-group-holds-2nd-strike-in-a-week",
    "emergency": "https://www.rappler.com/philippines/marcos-declares-national-energy-emergency-march-2026/",
    "asean": SUN + "cebu-scales-down-asean-summit-events",
    "arena-record": "https://tiebreakertimes.com.ph/tbt/creamline-opens-pvl-title-defense-with-straight-sets-win-over-akari-before-record-seaside-arena-crowd/386195",
    "arena-lany": SUN + "cebu-city-to-assess-arena-ceiling-after-cancellation-of-lany-concert",
    "arena-panels": SUN + "127-arena-ceiling-panels-cleared",
    "haze-local": SUN + "metro-cebus-very-unhealthy-air-quality-linked-to-local-emissions-not-indonesian-fires",
    "courts-list": "https://pickleballer.ph/courts/cebu-city",
    "pickle-boom": "https://www.philstar.com/the-freeman/cebu-business/2026/06/12/2534694/pickleball-boom-fuels-sports-tech-growth-philippines",
    "pickle-warehouse": "https://pickleballnewsasia.com/warehouses-turned-pickleball-courts-in-cebu-city-philippines-could-face-safety-inspections/",
    "pickle-srp": "https://sportspilipinas.com/latest-news/cebu-eyes-first-public-pickleball-courts-at-srp/",
    "top-ctu": "https://www.ctu.edu.ph/2026/12/126-ctu-board-exam-topnotchers-receive-%E2%82%B111-44m-in-cash-incentives/",
    "top-ctu-march": "https://www.ctu.edu.ph/2026/05/ctu-makes-history-with-47-topnotchers-in-march-2026-let/",
    "top-cnu": "https://cnu.edu.ph/88-cnu-graduates-top-teachers-exam/",
    "top-lept": "https://cebu.bomboradyo.com/over-200-cebu-graduates-make-top-10-in-september-2026-lept/",
    "top-uc-lept": "https://www.sunstar.com.ph/superbalita-cebu/27-ka-uc-topnotchers-misidlak-sa-cuble-lept",
    "top-cit": FREEMAN + "12/06/2574959/almost-800-cit-u-board-topnotchers-honored",
    "top-cit-ece": SUN + "cit-u-topnotchers-share-board-exam-preparation-challenges-future-plans",
    "top-usc-chem": "https://usc.edu.ph/usc-is-best-performing-school-has-1st-placer-in-chemical-engineers-board-exam",
    "top-usc-pharm": "https://usc.edu.ph/usc-tops-2026-pharmacist-board-exam-grabs-1st-place-three-top-10-spots",
    "top-usc-arch": "https://usc.edu.ph/usc-has-2-placers-96-pass-rate-in-architecture-licensure-exam",
    "top-nurse": SUN + "9-cebu-nursing-grads-land-in-top-10-of-august-september-2026-pnle",
    "top-cec": "https://www.philstar.com/banat/balita/2026/08/15/2549450/cec-nipasidungog-sa-tulo-nila-ka-lpet-topnotchers",
    "top-upc": MT + "05/15/regions/cebuano-shiela-marie-manabat-fulfills-dream-ranks-7th-in-2026-teacher-exam/2344169",
    "top-mech": SUN + "cebu-grad-tops-august-2026-mechanical-engineer-licensure-exam",
    "top-civil-sep": "https://www.thesummitexpress.com/2026/10/cebuano-fire-survivor-tops-september-2026-civil-engineering-board-exam.html",
    "top-civil-mar": "https://www.thesummitexpress.com/2026/04/march-2026-cele-topnotcher-from-cebu-to-receive-php-200k-cash.html",
    "bar": SUN + "usj-r-graduate-places-6th-in-2025-bar-exams",
    "film": "https://fdcp.ph/news/sinekabataan2026",
    "film-sun": SUN + "cebus-ailing-mountains-become-the-heart-of-sine-kabataan-entry-batong-bunga",
    "artfest": "https://www.filipinoart.ph/newsroom/2026/11/02/vision-motion-and-sound-recapping-tops-artfest-2026/",
    "michelin": SUN + "the-many-flavors-of-cebu-in-the-michelin-guide-2027",
    "six-peat": "https://www.philstar.com/the-freeman/cebu-sports/2026/12/21/2578231/undefeated-magis-eagles-complete-historic-six-peat",
    "youth-title": "https://www.philstar.com/the-freeman/cebu-sports/2026/07/27/2544997/cebu-city-cagers-seize-historic-easl-future-champions-crown",
    "beach-games": SUN + "all-roads-lead-to-cebu",
    "heat-classes": FREEMAN + "11/07/2568515/amid-rising-temperatures-schools-cut-class-hours",
    "irrigation": FREEMAN + "09/10/2555271/irrigation-crisis-hits-cebu-city",
    "playground": FREEMAN + "08/19/2550514/city-opens-new-playground-plaza-independencia",
    "seniors-aid": FREEMAN + "12/10/2575839/more-elderly-residents-become-eligible-city-aid",
    "rate-dec": SUN + "visayan-electric-cuts-residential-rate-by-28-centavos-per-kwh",
    "binaliw-2027": "https://www.philstar.com/the-freeman/cebu-sports/2026/12/05/2574769/ch-eyes-binaliw-landfill-return-early-2027",
    "top-ree": FREEMAN + "09/17/2556928/what-3-new-electrical-engineers-sacrificed-top-board-exam",
    "top-uc-reale": "https://uc.edu.ph/news/uc-produces-5-reale-topnotchers-extends-5-year-streak-2/",
    "top-ot": "https://cdu.edu.ph/cdu-college-of-rehabilitative-sciences-earns-1st-place-and-7th-place-in-the-june-2026-otle/",
    "top-plumb-feb": "https://www.thesummitexpress.com/2026/07/top-10-passers-july-2026-master-plumber-board-exam-results.html",
    "top-plumb-jul": "https://www.thesummitexpress.com/2026/07/full-results-july-2026-mple-master-plumber-board-exam.html",
    "top-mech-story": "https://www.thesummitexpress.com/2026/08/cebu-electrical-engineer-tops-august-2026-mele-after-missing-reele-top-10.html",
    "rate-table": "https://gosolarph.com/guides/veco-rate-per-kwh/",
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
