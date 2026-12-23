"""M4: save pages for the four-chapter edition and print the sentences that carry counts, dates and venues.

One plain request per page. Refusals are recorded and left alone. Reclub pages are deliberately absent: Reclub's terms
prohibit automated or manual harvesting of its content.
"""
import datetime, html, json, pathlib, re, sys, time, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "data/research/raw/web/m4"
WEB.mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8")
S = "https://www.sunstar.com.ph/"
T = "http://www.takbo.ph/"
PAGES = {'haze-resume': 'https://mytv.ph/article/students-back-to-school-as-metro-cebu-air-quality-improves', 'haze-freeman': 'https://www.philstar.com/the-freeman/cebu-news/2026/09/03/2553765/toxic-haze-halts-classes', 'haze-peak': 'https://www.sunstar.com.ph/cebu/haze-grounds-students', 'haze-0921': 'https://www.philstar.com/the-freeman/cebu-news/2026/09/21/2557767/classes-suspended', 'haze-start': 'https://www.sunstar.com.ph/cebu/thick-haze-covers-metro-cebu-in-person-classes-suspended', 'walk': 'https://www.sunstar.com.ph/cebu/240000-people-join-2026-walk-with-jesus', 'walk-cdn': 'https://cebudailynews.inquirer.net/685963/over-240000-join-walk-with-jesus-as-fiesta-senor-2026-opens', 'procession': 'https://cebudailynews.inquirer.net/689387/fiesta-senor-2026-safe-orderly-fluvial-parade-solemn-foot-procession', 'brt-start': 'https://www.bworldonline.com/the-nation/2026/03/12/736053/cebu-brt-begins-partial-operations/', 'waste-dec': 'https://www.sunstar.com.ph/cebu/binaliw-closure-leaves-cebu-in-prolonged-waste-emergency', 'waste-crisis': 'https://www.sunstar.com.ph/cebu/cebu-citys-garbage-crisis-uncoordinated-pickups-disposal-deficits-spark-alarm', 'fire-mambaling': 'https://www.sunstar.com.ph/cebu/sunday-inferno'}
PATTERN = r"(?i)\d[\d,]{2,}\s*(runners|participants|entries|registr)|runners|participants|venue|held (at|on)|gun.?start|will (be held|take place)|2026"
log = []
for pid, url in PAGES.items():
    f = WEB / f"{pid}.html"
    status = "200"
    if not f.exists():
        try:
            r = requests.get(url, headers={"User-Agent": "civic-data-research/0.1"}, timeout=45)
            status = str(r.status_code)
            if r.ok:
                f.write_bytes(r.content)
        except requests.RequestException as e:
            status = type(e).__name__
        time.sleep(2)
    log.append({"id": pid, "url": url, "http_status": status, "saved": f.exists(), "retrieved": datetime.date.today().isoformat()})
    print(f"\n## {pid} [{status}]")
    if not f.exists():
        continue
    page = f.read_text("utf-8", "replace")
    published = re.search(r'(?:datePublished|article:published_time)["\']?\s*(?:content=|:)\s*["\']([^"\']{8,30})', page)
    print("published:", published.group(1) if published else "?")
    text = re.sub(r"<script.*?</script>|<style.*?</style>", " ", page, flags=re.S)
    text = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", text)).split())
    hits = []
    for s in re.split(r"(?<=[.!?])\s+", text):
        if 25 < len(s) < 300 and re.search(PATTERN, s) and s not in hits:
            hits.append(s)
    hits.sort(key=lambda s: not re.search(r"(?i)\d[\d,]{2,}\s*(\w+\s){0,2}(runners|participants|entries|registr)|(runners|participants).{0,30}\d[\d,]{2,}", s))
    for h in hits[:int(sys.argv[1]) if len(sys.argv) > 1 else 3]:
        print(" -", h)
(WEB / "_fetch_log.json").write_text(json.dumps(log, indent=1), encoding="utf-8")
