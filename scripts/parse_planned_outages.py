"""Count the planned power interruptions Visayan Electric announced for Cebu City in 2026.

Input: the text of its weekly "Service Interruption" posts (visayanelectric.com/post/service-interruption-...), saved in
data/research/raw/visayan-electric/. Output: data/research/processed/visayan_electric_planned_2026.csv, one row per notice.
A notice is one job at one place and time. It says what was planned, not what happened, and nothing about unplanned outages.
"""
import csv, datetime, pathlib, re, statistics, sys, unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "data/research/raw/visayan-electric"
OUT = ROOT / "data/research/processed/visayan_electric_planned_2026.csv"
MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"
DATE = re.compile(rf"^\W*({MONTHS}) (\d{{1,2}})(?:\s*[-–&]\s*(?:({MONTHS}) )?(\d{{1,2}}))?,? ?2026")


def notices(path):
    # some cancellations are typed in decorative letters, which NFKC turns back into plain ones
    lines = [l.replace("\u200b", "").strip() for l in unicodedata.normalize("NFKC", path.read_text(encoding="utf-8")).split("\n")]
    day, start = None, 0
    for i, line in enumerate(lines):
        if DATE.match(line) and "Time" not in line:
            day, start = line.strip("\u200b "), i
        if re.match(r"(?i)^purpose", line):
            # the time, and whether it was cancelled, sit between the previous notice and the purpose
            k = i - 1
            while k > start and not re.match(r"(?i)^(time|when)\b", lines[k]):
                k -= 1
            head = " ".join(lines[k:i])
            a = next((j for j in range(i, min(i + 12, len(lines))) if re.match(r"(?i)^areas? affected", lines[j])), None)
            if a is None:
                yield day, head, "", ""
                continue
            stop = next((j for j in range(a + 1, len(lines)) if re.match(r"(?i)^(view the map|map\b|time\b|when\b|purpose)", lines[j]) or DATE.match(lines[j])), len(lines))
            yield day, head, " ".join(lines[i:a]), " ".join(lines[a:stop])


rows, seen = [], set()
for f in sorted(RAW.glob("*.txt")):
    for day, head, purpose, area in notices(f):
        place = re.split(r"(?i),? (?:including |along )", re.sub(r"(?i)^areas? affected:? ?", "", area))[0].strip(" ,")
        hours = re.search(r"\(?([\d.]+) ?hrs?", head)
        key = (day, head, place)
        if key in seen:
            continue
        seen.add(key)
        rows.append({"date": day, "time": re.sub(r"(?i)^(time|when):? ?", "", head), "hours": hours[1] if hours else "",
                     "cancelled": "yes" if re.search(r"(?i)cancel", head) else "no", "place": place,
                     "cebu_city": "yes" if re.search("Cebu City|Cebu & Mandaue City", place) else "no", "notice": f.stem})
with OUT.open("w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, rows[0].keys()); w.writeheader(); w.writerows(rows)
if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    city = [r for r in rows if r["cebu_city"] == "yes"]
    kept = [r for r in city if r["cancelled"] == "no"]
    h = [float(r["hours"]) for r in kept if r["hours"]]
    print(len(rows), "notices;", len(city), "Cebu City;", len(kept), "not marked cancelled; cancelled total", sum(r["cancelled"] == "yes" for r in rows))
    print("hours known", len(h), "median", statistics.median(h), "min", min(h), "max", max(h))
    print("no date", sum(not r["date"] for r in rows), "no place", [r["notice"] for r in rows if not r["place"]])
    print([r["place"] for r in rows if r["cebu_city"] == "no" and "Cebu" in r["place"]][:8])
    days = set()
    for r in rows:
        m = re.search(rf"({MONTHS}) (\d+)", r["date"]); days.add(datetime.datetime.strptime(f"{m[1]} {m[2]} 2026", "%B %d %Y").date())
    order = sorted(days)
    print("first", order[0], "last", order[-1], "gaps over 5 days", [(str(a), str(b)) for a, b in zip(order, order[1:]) if (b - a).days > 5])
    print("not matched to a town", [r["place"] for r in rows if not re.search("Cebu City|Mandaue|Talisay|Liloan|Consolacion|Minglanilla|Naga|San Fernando", r["place"])][:12])
    by = {}
    for r in kept:
        m = re.search(MONTHS, r["date"])[0][:3]; by[m] = by.get(m, 0) + 1
    print(by)
