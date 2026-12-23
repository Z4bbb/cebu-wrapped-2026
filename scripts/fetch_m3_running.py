"""M3: save running-event pages and print the sentences that carry counts, dates and venues.

One plain request per page. Refusals are recorded and left alone. Reclub pages are deliberately absent: Reclub's terms
prohibit automated or manual harvesting of its content.
"""
import datetime, html, json, pathlib, re, sys, time, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "data/research/raw/web/m3"
WEB.mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8")
S = "https://www.sunstar.com.ph/"
T = "http://www.takbo.ph/"
PAGES = {
    "ccm-gunstart": "https://cebudailynews.inquirer.net/686109/cebu-marathon-2026-ready-for-gun-start",
    "ccm-after": S + "superbalita-cebu/cebu-city-marathon-2026-giuwan-og-mga-reklamo",
    "ccm-launch": "https://www.philstar.com/the-freeman/cebu-sports/2025/07/20/2459315/bigger-better-more-festive-cebu-marathon-2026-officially-launched",
    "cim-faq": "https://raceroster.com/events/2026/114290/singlife-cebu-international-marathon/page/faqs",
    "bulldogs": S + "cebu/nu-cebu-to-hold-1st-bulldogs-run",
    "yakult": S + "cebu/yakult-10-miler-slated-in-august",
    "yakult-video": "https://www.manilatimes.net/2026/08/22/videos/watch-3k-runners-to-join-cebu-marathon-event/2410315",
    "keepgoing": "https://www.manilatimes.net/2026/09/18/sports/cebu-city-fun-run-supports-drug-prevention-efforts/2427405",
    "winzir": "https://cebudailynews.inquirer.net/739523/winzir-color-run-2026-set-to-bring-color-fitness-and-exciting-rewards-to-cebu",
    "heritage": T + "2026/03/cebu-heritage-tourism-run-2026/",
    "popeye": T + "2026/02/popeye-run-cebu-2026/",
    "hoka": "https://raceroster.com/events/2026/114525/hoka-midnight-run-asia-2026-cebu/page/race-mechanics",
    "stripes": "https://raceroster.com/events/2026/140341/mcdonalds-stripes-run-2026-cebu",
    "puma": "https://raceroster.com/events/2026/127013/puma-philippine-half-marathon-series-2026-cebu-leg/page/frequently-asked-questions-faqs",
    "decathlon": "https://www.thecebupage.com/post/secure-your-slot-for-the-decathlon-cebu-half-marathon-2026-before-slots-run-out",
    "milo": "https://www.philstar.com/the-freeman/cebu-sports/2026/09/08/2554807/dizon-zamora-rule-milo-marathon-cebu-leg",
    "dagan": "https://www.manilatimes.net/2026/11/06/sports/6000-to-join-half-marathon-in-mandaue/2462655",
    "ccm-results": "https://cebumarathon.myruntime.com/results/cebu-marathon-2026",
    "knc-xmas": T + "tag/cebu-fun-run/",
    "hoka-faq": "https://raceroster.com/events/2026/114525/hoka-midnight-run-asia-2026-cebu",
    "stripes-faq": "https://raceroster.com/events/2026/140341/mcdonalds-stripes-run-2026-cebu/page/faqs",
    "alin-pr": "https://www.pressreader.com/philippines/manila-times/20260828/282016154182330",
    "sinulog-run": "https://www.takbo.ph/2025/08/sinulog-run-2026/",
    "hoka-pf": "https://www.pinoyfitness.com/2026/02/hoka-midnight-run-asia-2026/",
    "calendar-ahotu": "https://www.ahotu.com/calendar/running/cebu-city-0700000000-phl",
    "calendar-runsilog": "https://www.runsilog.com/races/cebu",
}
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
