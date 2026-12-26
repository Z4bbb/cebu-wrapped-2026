"""M9: save the pages behind the December 2026 corrections. One plain request per page; saved pages are not fetched again."""
import datetime, json, pathlib, sys, time, requests

WEB = pathlib.Path(__file__).resolve().parents[1] / "data/research/raw/web/m9"
sys.stdout.reconfigure(encoding="utf-8")
GMA = "https://www.gmanetwork.com/news/topstories/nation/"
PAGES = {
    "psa-0730600022": "https://psa.gov.ph/classification/psgc/brgydetail/0730600022",
    "top-dentist": GMA + "1012759/southwestern-university-grad-tops-november-2026-dentists-licensure-exam/story/",
    "top-naval": GMA + "1005643/university-of-cebu-grad-tops-naval-architects-computer-based-licensure-exam/story/",
}
WEB.mkdir(parents=True, exist_ok=True)
log = []
for name, url in PAGES.items():
    f = WEB / f"{name}.html"
    if not f.exists():
        r = requests.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=40)
        if r.status_code != 200:
            print("refused", r.status_code, name); continue
        f.write_bytes(r.content); time.sleep(0.5)
    log.append({"id": name, "url": url, "status": 200, "retrieved": datetime.date.fromtimestamp(f.stat().st_mtime).isoformat(), "bytes": f.stat().st_size})
(WEB / "_fetch_log.json").write_text(json.dumps(log, indent=1), encoding="utf-8")
print(len(log), "pages")
