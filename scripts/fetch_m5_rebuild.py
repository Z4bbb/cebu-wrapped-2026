"""M5: save the pages behind the story rebuild (oil shock, water outages, the December dawn Mass, what is still open).

One plain request per page. Refusals are recorded and left alone. Pages already saved are not fetched again.
"""
import datetime, json, pathlib, sys, time, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "data/research/raw/web/m5"
WEB.mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8")
PAGES = {
    "oil-shock": "https://www.sunstar.com.ph/cebu/oil-shock-drives-cebu-inflation-to-129-in-april",
    "misa-1": "https://cebudailynews.inquirer.net/794753/misa-de-gallo-day-1-cebu-faithful-gather-at-the-cathedral",
    "binaliw-findings": "https://www.greenpeace.org/philippines/press/69091/envi-labor-groups-seek-release-of-probe-findings-on-deadly-binaliw-trash-slide/",
    "sugbo-12": "https://sugbo.ph/2026/12-unforgettable-cebu-stories/",
}
PAGES.update(dict(a.split("=", 1) for a in sys.argv[1:]))
LOG = WEB / "_fetch_log.json"
log = {e["id"]: e for e in json.loads(LOG.read_text("utf-8"))} if LOG.exists() else {}
for pid, url in PAGES.items():
    f = WEB / f"{pid}.html"
    if f.exists():
        continue
    try:
        r = requests.get(url, headers={"User-Agent": "civic-data-research/0.1"}, timeout=45)
        status = str(r.status_code)
        if r.ok:
            f.write_bytes(r.content)
    except requests.RequestException as e:
        status = type(e).__name__
    log[pid] = {"id": pid, "url": url, "http_status": status, "saved": f.exists(), "retrieved": datetime.date.today().isoformat()}
    print(pid, status)
    time.sleep(2)
LOG.write_text(json.dumps(list(log.values()), indent=1), encoding="utf-8")
