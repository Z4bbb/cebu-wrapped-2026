"""Join 2015 and 2020 barangay counts (HDX mirrors of PSA tables) to the 2024 OpenSTAT table."""
import csv, pathlib
import openpyxl

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data/research/raw", ROOT / "data/research/processed"

p24 = {r["psgc"]: r for r in csv.DictReader(open(OUT / "cebu_city_barangay_population_2024.csv", encoding="utf-8"))}

def key(old_code):  # PH072217bbb -> 0730600bbb
    return "0730600" + old_code[-3:]

p15, p15names, dup15 = {}, {}, 0
with open(next((RAW / "hdx-philippines-2015-census-population-admin4-single-age").glob("*.csv")),
          encoding="utf-8-sig", errors="replace", newline="") as f:
    r = csv.reader(f); head = next(r)
    print("2015 extra columns:", head[-8:])
    for row in r:
        if row[4] == "PH072217000":
            k = key(row[6]); dup15 += k in p15
            cells = dict(zip(head[8:], row[8:]))
            p15[k] = cells; p15names[k] = row[7]

wb = openpyxl.load_workbook(next((RAW / "hdx-2020-census-total-population-by-barangay_admin4").glob("*.xlsx")), read_only=True)
p20, p20names = {}, {}
for row in wb["2020 CPH"].iter_rows(min_row=2, values_only=True):
    if row[7] == "PH072217000" or str(row[0]).startswith("07306"):
        k = key(row[9]); p20[k] = int(row[12]); p20names[k] = row[8]
print("2015 rows", len(p15), "dup", dup15, "2020 rows", len(p20))

def total2015(cells):
    for c in ("T_TL", "Total", "TOTAL"):
        if c in cells: return int(float(cells[c].replace(",", "")))
    return sum(int(float(v.replace(",", "") or 0)) for c, v in cells.items()
               if c[:1] in "FM" and (c[1:].isdigit() or "Under" in c or "over" in c.lower() or "+" in c))

rows = []
for k, r in p24.items():
    a, b, c = total2015(p15[k]), p20[k], int(r["population_2024"])
    rows.append({"psgc": k, "name": r["name"], "name_2015": p15names[k], "name_2020": p20names[k],
                 "population_2015": a, "population_2020": b, "population_2024": c,
                 "change_2020_2024": c - b, "pct_change_2020_2024": round((c - b) / b * 100, 2),
                 "pct_change_2015_2024": round((c - a) / a * 100, 2)})
for y, official in (("2015", 922611), ("2020", 964169), ("2024", 965332)):
    s = sum(x[f"population_{y}"] for x in rows)
    print(y, "sum", s, "official", official, "diff", s - official)
with open(OUT / "cebu_city_barangay_population_history.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
big = sorted(rows, key=lambda x: x["pct_change_2020_2024"])
for x in big[:6] + big[-6:]:
    print(x["name"], x["name_2020"], x["population_2015"], x["population_2020"], x["population_2024"], x["pct_change_2020_2024"])
print("barangays shrinking 2020-24:", sum(x["change_2020_2024"] < 0 for x in rows))
