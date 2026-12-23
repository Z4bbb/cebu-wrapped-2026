"""Cross-source checks behind DATA_QUALITY_ASSESSMENT.md. Writes data/research/processed/quality_checks.json."""
import collections, csv, json, pathlib
import geopandas as gpd, openpyxl, pandas as pd, shapely

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data/research/raw", ROOT / "data/research/processed"
res = {}
b = gpd.read_file(OUT / "cebu_city_barangays.geojson").to_crs(32651)
pop = pd.read_csv(OUT / "cebu_city_barangay_population_2024.csv", dtype={"psgc": str})
haz = pd.read_csv(OUT / "cebu_city_barangay_hazard_area_share.csv", dtype={"psgc": str})

# density
m = pop.merge(b[["psgc", "area_km2_computed"]], on="psgc")
m["density_per_km2"] = (m.population_2024 / m.area_km2_computed).round(0).astype(int)
m[["psgc", "name", "population_2024", "area_km2_computed", "density_per_km2"]].to_csv(OUT / "cebu_city_barangay_density_2024.csv", index=False)
res["densest5"] = m.nlargest(5, "density_per_km2")[["name", "density_per_km2", "population_2024"]].values.tolist()
res["density_vs_population_spearman"] = round(m.population_2024.corr(m.density_per_km2, method="spearman"), 2)

# MGB vs NOAH flood
mgb = gpd.read_file(RAW / "mgb/GDI_Detailed_Flood_Susceptibility_Public_cebu_city_clip.geojson").to_crs(32651)
u = shapely.union_all(shapely.make_valid(mgb[mgb.FloodSusc.isin(["MF", "HF", "VHF"])].geometry.values))
mg = pd.DataFrame({"psgc": b.psgc, "mgb_mod_plus_pct": 100 * shapely.area(shapely.intersection(b.geometry.values, u)) / b.area})
h = haz.merge(mg, on="psgc")
h["noah100"] = h.flood_100yr_L2_pct + h.flood_100yr_L3_pct
top10 = lambda c: set(h.nlargest(10, c)["name"])
res["noah100_vs_mgb_spearman"] = round(h.noah100.corr(h.mgb_mod_plus_pct, method="spearman"), 2)
res["noah100_vs_mgb_top10_shared"] = sorted(top10("noah100") & top10("mgb_mod_plus_pct"))
res["mgb_city_mod_plus_km2"] = round(u.area / 1e6, 2)
k = pd.read_csv(OUT / "cebu_city_kalmaegi_flood_proxy.csv", dtype={"psgc": str})
h = h.merge(k[["psgc", "flag_pct"]], on="psgc")
res["noah100_vs_kalmaegi_spearman"] = round(h.noah100.corr(h.flag_pct, method="spearman"), 2)
res["noah100_vs_kalmaegi_top10_shared"] = sorted(top10("noah100") & set(h.nlargest(10, "flag_pct")["name"]))

# 2020 single-age file against PSA's published city total
wb = openpyxl.load_workbook(next((RAW / "hdx-popn-single-year-age-sex-and-barangay-census-2020").glob("*.xlsx")), read_only=True)
it = wb["Brgy_adm4"].iter_rows(values_only=True); head = next(it); col = head.index("Total_MF")
ages = [r for r in it if str(r[head.index("BgyCode_old")]).startswith("PH072217")]
res["age2020_rows"] = len(ages)
res["age2020_total_population_sum"] = int(sum(r[col] for r in ages))
res["psa_2020_total_population"] = 964169

# OSM duplicates: same amenity and name within 100 m
poi = json.loads((RAW / "osm/poi.json").read_text("utf-8"))["elements"]
recs = [(e["tags"].get("amenity"), e["tags"].get("name"), e.get("lon", e.get("center", {}).get("lon")),
         e.get("lat", e.get("center", {}).get("lat"))) for e in poi if e["tags"].get("name") and e["tags"].get("amenity")]
g = gpd.GeoDataFrame({"k": [f"{a}|{n.lower().strip()}" for a, n, *_ in recs]},
                     geometry=gpd.points_from_xy([r[2] for r in recs], [r[3] for r in recs]), crs=4326).to_crs(32651)
dups = 0
for _, s in g.groupby("k"):
    pts = list(s.geometry)
    dups += sum(any(p.distance(q) < 100 for q in pts[:i]) for i, p in enumerate(pts))
res["osm_likely_duplicate_named_amenities"] = dups
(OUT / "quality_checks.json").write_text(json.dumps(res, indent=1))
print(json.dumps(res, indent=1))
