"""PSA CPI (2018=100) for Cebu City and the Philippines, 2019 to latest: index and year-on-year change.

Writes the raw API responses and data/research/processed/cebu_city_cpi.csv.
"""
import csv, json, pathlib, time, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "data/research/raw/psa-openstat-cpi"
BASE = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2M/PI/"
TABLES = {  # name: (path, household group, measure)
    "cpi_index": ("CPI/2018NEW/0012M4ACP22.px", "all", "index"),
    "cpi_yoy": ("CPI/2018NEW/0012M4ACP23.px", "all", "yoy_percent"),
    "b30_index": ("BIH/2018NEW/0022M4ABIR1.px", "bottom30", "index"),
    "b30_yoy": ("BIH/2018NEW/0022M4ABIR2.px", "bottom30", "yoy_percent"),
}

RAW.mkdir(exist_ok=True)
rows = []
for name, (path, group, measure) in TABLES.items():
    f = RAW / f"{name}.json"
    if not f.exists():
        meta = requests.get(BASE + path, timeout=60)
        meta.raise_for_status()
        time.sleep(4)
        query = []
        for v in meta.json()["variables"]:
            values = v["values"]
            if v["code"].lower().startswith("geo"):
                values = [x for x, t in zip(v["values"], v["valueTexts"])
                          if "City of Cebu" in t or "CEBU CITY" in t.upper() or t.strip(". ").upper() == "PHILIPPINES"]
                assert len(values) == 2, [v["valueTexts"][int(x)] for x in values]
            query.append({"code": v["code"], "selection": {"filter": "item", "values": values}})
        res = requests.post(BASE + path, json={"query": query, "response": {"format": "json"}}, timeout=300)
        res.raise_for_status()
        f.write_bytes(res.content)
        time.sleep(5)
    data = json.loads(f.read_text("utf-8-sig"))
    meta_file = RAW / f"{name}_meta.json"
    if not meta_file.exists():
        meta_file.write_bytes(requests.get(BASE + path, timeout=60).content)
        time.sleep(4)
    labels = {v["code"]: dict(zip(v["values"], v["valueTexts"]))
              for v in json.loads(meta_file.read_text("utf-8-sig"))["variables"]}
    codes = [c["code"] for c in data["columns"] if c["type"] != "c"]
    for item in data["data"]:
        rec = {code: labels[code][key] for code, key in zip(codes, item["key"])}
        value = item["values"][0]
        try:
            value = float(value)
        except ValueError:
            continue  # PSA marks missing months with dots
        geo, commodity, year, period = (rec[c] for c in codes)
        rows.append([geo.strip(". "), group, measure, commodity, year, period, value])

out = ROOT / "data/research/processed/cebu_city_cpi.csv"
with out.open("w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh)
    w.writerow(["geography", "household_group", "measure", "commodity", "year", "period", "value"])
    w.writerows(rows)
print(len(rows), "rows")
