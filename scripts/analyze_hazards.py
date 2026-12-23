"""Share of each barangay's land area inside NOAH hazard polygons. Area exposure only: not people, not events."""
import csv, pathlib
import geopandas as gpd, shapely

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data/research/raw/noah-hazards", ROOT / "data/research/processed"
b = gpd.read_file(OUT / "cebu_city_barangays.geojson").to_crs(32651)
city = shapely.union_all(b.geometry.values)
west, south, east, north = b.to_crs(4326).total_bounds
LAYERS = {
    "flood_5yr": ("Flood_5yr_Cebu.zip", "Cebu/PH072200000_FH_5yr.shp", "Var"),
    "flood_25yr": ("Flood_25yr_Cebu.zip", "Cebu/PH072200000_FH_25yr.shp", "Var"),
    "flood_100yr": ("Flood_100yr_Cebu.zip", "Cebu/PH072200000_FH_100yr.shp", "Var"),
    "landslide": ("Landslide_LandslideHazards_Cebu.zip", "Cebu_LandslideHazards.shp", "LH"),
    "storm_surge_ssa4": ("Storm_Surge_StormSurgeAdvisory4_Cebu.zip", "Cebu_StormSurge_SSA4.shp", "HAZ"),
}
out = {p: {"psgc": p, "name": n} for p, n in zip(b.psgc, b.adm4_name)}
for layer, (z, member, col) in LAYERS.items():
    g = gpd.read_file(f"zip://{(RAW / z).as_posix()}!{member}", engine="pyogrio")
    print(layer, "crs", g.crs.to_epsg() if g.crs else None, "features", len(g), "values", sorted(g[col].unique()),
          "invalid", int((~g.is_valid).sum()))
    # explode province-wide multipolygons and keep only parts near the city before reprojecting
    g = g.explode(index_parts=False)
    g = g.cx[west:east, south:north].to_crs(32651)
    g["geometry"] = shapely.make_valid(g.geometry.values)
    g = g[g.intersects(city)]
    by_level = {int(v): shapely.union_all(shapely.intersection(s.geometry.values, city)) for v, s in g.groupby(col)}
    totals = {}
    for p, geom in zip(b.psgc, b.geometry):
        for lvl in (1, 2, 3):
            a = shapely.intersection(geom, by_level[lvl]).area if lvl in by_level else 0.0
            out[p][f"{layer}_L{lvl}_pct"] = round(100 * a / geom.area, 2)
    print("   city km2 by level", {k: round(v.area / 1e6, 2) for k, v in by_level.items()},
          "city km2", round(city.area / 1e6, 2))
with open(OUT / "cebu_city_barangay_hazard_area_share.csv", "w", newline="", encoding="utf-8") as f:
    rows = list(out.values()); w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
for layer in ("flood_100yr", "flood_5yr", "landslide", "storm_surge_ssa4"):
    top = sorted(rows, key=lambda r: -(r[f"{layer}_L2_pct"] + r[f"{layer}_L3_pct"]))[:5]
    print(layer, "medium+high top", [(r["name"], round(r[f"{layer}_L2_pct"] + r[f"{layer}_L3_pct"], 1)) for r in top])
