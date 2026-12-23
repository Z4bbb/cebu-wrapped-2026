"""M8: save the pages behind "When the Lights Went Out": press reports, and Visayan Electric's weekly notices of planned interruptions.

One plain request per page. Pages that refuse (Cebu Daily News, BusinessMirror) are left alone. Saved pages are not fetched again.
The notices are kept as text only: each web page is 1.4 MB of layout around two pages of words.
"""
import datetime, html, json, pathlib, re, sys, time, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB, NOTICES = ROOT / "data/research/raw/web/m8", ROOT / "data/research/raw/visayan-electric"
sys.stdout.reconfigure(encoding="utf-8")
AGENT = {"User-Agent": "Mozilla/5.0"}
SUN, FREEMAN = "https://www.sunstar.com.ph/cebu/", "https://www.philstar.com/the-freeman/cebu-news/2026/"
PAGES = {
    "line-trip": SUN + "leytecebu-line-trip-cuts-power-to-46-barangays",
    "summit": SUN + "baricuatro-calls-for-energy-summit-amid-recurring-rotational-brownouts-in-cebu",
    "strain": SUN + "visayas-grid-still-under-strain",
    "insider": "https://insiderph.com/daily-brownouts-put-cebus-economic-growth-at-risk",
    "xmas": FREEMAN + "09/06/2554360/doe-beefs-efforts-avoid-christmas-dark",
    "fr-aug12": FREEMAN + "08/12/2548768/visayas-grid-extended-red-alert",
    "fr-aug13": FREEMAN + "08/13/2549008/visayas-power-supply-still-tight",
    "trib28": "https://tribune.net.ph/amp/story/2026/05/28/metro-cebu-braces-for-possible-rotational-brownouts",
}


def words(page):
    """The words of a notice, one line each, from the end of its header to the list of other posts."""
    page = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", page, flags=re.S)
    page = re.sub(r"</(p|div|li|h\d|span|td|tr)>|<br[^>]*>", "\n", page)
    text = html.unescape(re.sub(r"<[^>]+>", "", page)).replace("\xa0", " ")
    text = "\n".join(" ".join(l.split()) for l in text.split("\n") if l.strip())
    text = text[max(0, text.find("min read")):]
    return text[:text.find("Recent Posts")] if "Recent Posts" in text else text


log = []
for name, url in PAGES.items():
    f = WEB / f"{name}.html"
    if not f.exists():
        r = requests.get(url, headers=AGENT, timeout=40)
        if r.status_code != 200:
            print("refused", r.status_code, name); continue
        f.write_bytes(r.content); time.sleep(0.5)
    log.append({"id": name, "url": url, "status": 200, "retrieved": datetime.date.fromtimestamp(f.stat().st_mtime).isoformat(), "bytes": f.stat().st_size})
(WEB / "_fetch_log.json").write_text(json.dumps(log, indent=1), encoding="utf-8")

site = requests.get("https://www.visayanelectric.com/blog-posts-sitemap.xml", headers=AGENT, timeout=40).text
for url in sorted(set(re.findall(r"https://[^<\"]*/post/[^<\"]*interruption[^<\"]*2026", site))):
    f = NOTICES / (url.rsplit("/", 1)[1] + ".txt")
    if not f.exists():
        f.write_text(words(requests.get(url, headers=AGENT, timeout=60).text), encoding="utf-8"); time.sleep(0.5)
print(len(log), "pages,", len(list(NOTICES.glob("*.txt"))), "notices")
