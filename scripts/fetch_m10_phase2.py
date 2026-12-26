"""M10: save the pages behind the Phase 2 additions (displaced families, dengue in the province, the power emergency). One plain request per page.

SunStar and Cebu Daily News refuse scripted requests, and we do not work around that: the same facts come from DSWD's own reports, The Freeman and InsiderPH.
"""
import datetime, json, pathlib, sys, time, requests

WEB = pathlib.Path(__file__).resolve().parents[1] / "data/research/raw/web/m10"
sys.stdout.reconfigure(encoding="utf-8")
DSWD = "https://dromic.dswd.gov.ph/wp-content/uploads/2026/"
PAGES = {
    "power-insider.html": "https://insiderph.com/rdc-7-seeks-power-emergency-declaration-for-cebu-bohol",
    "power-tribune.html": "https://tribune.net.ph/2026/10/03/rdc-7-declares-power-emergency",
    "dengue-province.html": "https://www.philstar.com/the-freeman/cebu-news/2026/11/24/2572277/59-deaths-january-cebu-tops-central-visayas-dengue-cases",
    "tino-may.pdf": DSWD + "05/DSWD-DROMIC-Report-76-on-the-Effects-of-Typhoon-Tino-as-of-13-May-2026-6PM.pdf",
    "tino-oct.pdf": DSWD + "10/DSWD-DROMIC-Report-83-on-the-Effects-of-Typhoon-Tino-as-of-05-October-2026-6PM.pdf",
    "quake-sep.pdf": DSWD + "09/DSWD-DROMIC-Report-56-on-the-Effects-of-Magnitude-6.9-Earthquake-in-the-City-of-Bogo-Cebu-as-of-17-September-2026-6PM.pdf",
}
WEB.mkdir(parents=True, exist_ok=True)
log = []
for name, url in PAGES.items():
    f = WEB / name
    if not f.exists():
        r = requests.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=90)
        if r.status_code != 200:
            print("refused", r.status_code, name); continue
        f.write_bytes(r.content); time.sleep(0.5)
    log.append({"id": f.stem, "url": url, "status": 200, "retrieved": datetime.date.fromtimestamp(f.stat().st_mtime).isoformat(), "bytes": f.stat().st_size})
(WEB / "_fetch_log.json").write_text(json.dumps(log, indent=1), encoding="utf-8")
print(len(log), "of", len(PAGES), "saved")
