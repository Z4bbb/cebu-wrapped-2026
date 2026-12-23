"""M1: PSA CPI weights, and a comparison of Cebu City with neighbouring areas.

Raw responses go to data/research/raw/psa-openstat-cpi/. Saved responses are reused.
"""
import csv, json, pathlib, time, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "data/research/raw/psa-openstat-cpi"
OUT = ROOT / "data/research/processed"
BASE = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2M/PI/"
AREAS = ["PHILIPPINES", "CENTRAL VISAYAS", "CEBU", "CITY OF CEBU", "CEBU CITY", "LAPU-LAPU", "MANDAUE"]
COMPARE = ["0 -", "01 -", "01.1 -", "01.1.1.12 -", "01.1.3 -", "01.1.7 -", "04.1 -", "04.4.1 -", "04.5.1 -", "07.2.2.1 -"]


def area_name(label):
    t = label.strip(". ").upper().replace(" (CAPITAL)", "")
    if "REGION VII" in t:
        return "Central Visayas"
    for key, name in (("PHILIPPINES", "Philippines"), ("CITY OF CEBU", "Cebu City"), ("CEBU CITY", "Cebu City"),
                      ("LAPU-LAPU", "Lapu-Lapu"), ("MANDAUE", "Mandaue"), ("CEBU", "Cebu province")):
        if t == key or t.endswith("OF " + key) or (key == "LAPU-LAPU" and key in t) or (key == "MANDAUE" and key in t):
            return name
    return None


def fetch(name, path, keep):
    """keep(variable_code, value_text) decides which values of each dimension to request."""
    f, m = RAW / f"{name}.json", RAW / f"{name}_meta.json"
    if not m.exists():
        r = requests.get(BASE + path, timeout=60)
        r.raise_for_status()
        m.write_bytes(r.content)
        time.sleep(5)
    meta = json.loads(m.read_text("utf-8-sig"))["variables"]
    if not f.exists():
        query = [{"code": v["code"], "selection": {"filter": "item", "values": [
            x for x, t in zip(v["values"], v["valueTexts"]) if keep(v["code"], t)]}} for v in meta]
        r = requests.post(BASE + path, json={"query": query, "response": {"format": "json"}}, timeout=300)
        r.raise_for_status()
        f.write_bytes(r.content)
        time.sleep(5)
    data = json.loads(f.read_text("utf-8-sig"))
    labels = {v["code"]: dict(zip(v["values"], v["valueTexts"])) for v in meta}
    codes = [c["code"] for c in data["columns"] if c["type"] != "c"]
    for item in data["data"]:
        try:
            value = float(item["values"][0])
        except ValueError:
            continue
        yield [labels[c][k] for c, k in zip(codes, item["key"])], value


def write(path, header, rows):
    with path.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(header)
        w.writerows(rows)
    print(path.name, len(rows), "rows")


weights = []
for group, path in (("all", "CPI/2018NEW/0012M4ACP25.px"), ("bottom30", "BIH/2018NEW/0022M4ABIR3.px")):
    keep = lambda code, t: not code.lower().startswith("geo") or area_name(t) in ("Cebu City", "Philippines")
    for (geo, commodity, *_), value in fetch(f"weights_{group}", path, keep):
        weights.append([area_name(geo), group, commodity, value])
write(OUT / "cebu_city_cpi_weights.csv", ["geography", "household_group", "commodity", "weight"], weights)


def keep_compare(code, t):
    low = code.lower()
    if low.startswith("geo"):
        return area_name(t) is not None
    if low.startswith("commodity"):
        return any(t.startswith(p) for p in COMPARE)
    if low.startswith("year"):
        return t in ("2024", "2025", "2026")
    return True


rows = [[area_name(g), c, y, p, v] for (g, c, y, p), v in
        fetch("areas_index", "CPI/2018NEW/0012M4ACP22.px", keep_compare)]
write(OUT / "cpi_area_comparison.csv", ["geography", "commodity", "year", "period", "index"], rows)
print(sorted({r[0] for r in rows}))
