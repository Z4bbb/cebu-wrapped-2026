"""Extract Cebu City barangays from the HDX COD-AB admin4 layer and compare them with PSA PSGC codes."""
import csv, pathlib, zipfile, json
import geopandas as gpd

ROOT = pathlib.Path(__file__).resolve().parents[1]
src = ROOT / "data/research/raw/hdx-cod-ab/phl_admin_boundaries.geojson.zip"
g = gpd.read_file(f"zip://{src.as_posix()}!phl_admin4.geojson",
                  bbox=(123.70, 10.20, 124.00, 10.55), engine="pyogrio")
print("columns", list(g.columns), "crs", g.crs)
# The current release uses dotted P-codes; `adm4_srcid` keeps the old PSGC form PH07022 17 bbb (= 072217bbb).
# The barangay sequence bbb is assumed to carry over to the 10-digit PSGC 0730600bbb; names are checked below.
city = g[g.adm4_srcid.str.startswith("PH0702217")].copy()
city["psgc"] = "0730600" + city.adm4_srcid.str[-3:]
print("features", len(city), "unique", city.psgc.nunique(), "invalid", int((~city.is_valid).sum()),
      "multipart", int((city.geom_type == "MultiPolygon").sum()))
print(city.iloc[0].drop("geometry").to_dict())
pop = list(csv.DictReader(open(ROOT / "data/research/processed/cebu_city_barangay_population_2024.csv", encoding="utf-8")))
a, b = {r["psgc"] for r in pop}, set(city.psgc)
print("PSA not in boundaries", sorted(a - b), "boundaries not in PSA", sorted(b - a))
names = {r["psgc"]: r["name"] for r in pop}
print("name differences", [(names[c], n) for c, n in zip(city.psgc, city.adm4_name) if c in names and names[c] != n])
utm = city.to_crs(32651)
area = utm.area / 1e6
print("total km2 %.2f (PSA city land area 293.17)" % area.sum(), "min", round(area.min(), 3), "max", round(area.max(), 2))
u = utm.geometry.make_valid()
union = u.union_all()
print("overlap km2 %.4f" % ((area.sum() * 1e6 - union.area) / 1e6), "union type", union.geom_type,
      "holes", sum(len(p.interiors) for p in getattr(union, "geoms", [union])))
out = ROOT / "data/research/processed/cebu_city_barangays.geojson"
city[["psgc", "adm4_name", "adm4_srcid", "adm4_pcode", "valid_from", "version", "geometry"]].assign(area_km2_computed=area.round(4).values).to_file(out, driver="GeoJSON")
print(out.stat().st_size)
