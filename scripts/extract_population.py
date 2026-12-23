"""Build the 80-barangay 2024 population table and validate it against the city row."""
import csv, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "data/research/raw/psa-openstat"
codes = json.loads((RAW / "geo_codes.json").read_text())
with open(RAW / "0071A6DTPH6_cebu_city_labels.csv", encoding="utf-8-sig", newline="") as f:
    names = [r[0].lstrip(".") for r in list(csv.reader(f))[1:]]
assert len(names) == len(codes)
cells = {tuple(x["key"]): int(x["values"][0]) for x in
         json.loads((RAW / "0071A6DTPH6_cebu_city.json").read_text("utf-8-sig"))["data"]}
rows = [{"psgc": c, "name": n, "population_2024": cells[c, "0"],
         "household_population_2024": cells[c, "1"], "households_2024": cells[c, "2"]}
        for c, n in zip(codes, names)]
city, brgys = rows[0], rows[1:]
assert city["psgc"] == "0730600000" and len(brgys) == 80 and len({r["psgc"] for r in brgys}) == 80
for k in ("population_2024", "household_population_2024", "households_2024"):
    total = sum(r[k] for r in brgys)
    print(k, "barangay sum", total, "city row", city[k])
    assert total == city[k]
out = ROOT / "data/research/processed"; out.mkdir(exist_ok=True)
with open(out / "cebu_city_barangay_population_2024.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(city)); w.writeheader(); w.writerows(brgys)
s = sorted(brgys, key=lambda r: -r["population_2024"])
print("top", [(r["name"], r["population_2024"]) for r in s[:5]])
print("bottom", [(r["name"], r["population_2024"]) for r in s[-3:]])
print(names[1:])
