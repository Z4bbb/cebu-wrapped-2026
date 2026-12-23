"""Save MGB public susceptibility layers for Cebu City and summarise the EOS Kalmaegi flood proxy by barangay."""
import io, json, pathlib, zipfile, requests
import geopandas as gpd, shapely

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "data/research/raw"
b = gpd.read_file(ROOT / "data/research/processed/cebu_city_barangays.geojson")
bbox = ",".join(str(round(v, 4)) for v in b.total_bounds)
base = "https://controlmap.mgb.gov.ph/arcgis/rest/services/GeospatialDataInventory_Public/"
(RAW / "mgb").mkdir(exist_ok=True)
# Bulk geometry queries return HTTP 500, so fetch object IDs first and then one feature per request.
env = {"geometry": bbox, "geometryType": "esriGeometryEnvelope", "inSR": 4326, "spatialRel": "esriSpatialRelIntersects"}
area = shapely.union_all(b.geometry.values)
for name, field in (("GDI_Detailed_Flood_Susceptibility_Public", "FloodSusc"),
                    ("GDI_Detailed_Rain_induced_Landslide_Susceptibility_Public", "LndslideSusc")):
    url = f"{base}{name}/MapServer/0/query"
    ids = requests.get(url, params={**env, "returnIdsOnly": "true", "f": "json"}, timeout=90).json().get("objectIds") or []
    feats, failed = [], []
    for i in ids:
        try:
            r = requests.get(url, timeout=180, params={"objectIds": i, "outFields": f"OBJECTID,{field}",
                                                       "returnGeometry": "true", "outSR": 4326, "f": "geojson"})
            for f in r.json()["features"]:
                geom = shapely.make_valid(shapely.geometry.shape(f["geometry"]))
                clip = shapely.intersection(geom, area)
                if not clip.is_empty:
                    feats.append({"type": "Feature", "properties": f["properties"], "geometry": shapely.geometry.mapping(clip)})
        except Exception as e:
            failed.append((i, type(e).__name__))
    (RAW / "mgb" / f"{name}_cebu_city_clip.geojson").write_text(json.dumps({"type": "FeatureCollection", "features": feats}))
    print(name, "ids", len(ids), "kept", len(feats), "failed", failed, sorted({str(f["properties"][field]) for f in feats}))

with zipfile.ZipFile(RAW / "eos-kalmaegi/fpm.zip") as z:
    inner = [n for n in z.namelist() if n.endswith("_shp.zip")][0]
    (RAW / "eos-kalmaegi/fpm_shp.zip").write_bytes(z.read(inner))
g = gpd.read_file(f"zip://{(RAW / 'eos-kalmaegi/fpm_shp.zip').as_posix()}", bbox=tuple(b.total_bounds))
u = b.to_crs(32651); flood = shapely.union_all(shapely.make_valid(g.to_crs(32651).geometry.values))
u["flag_km2"] = shapely.area(shapely.intersection(u.geometry.values, flood)) / 1e6
u["flag_pct"] = 100 * u.flag_km2 / (u.area / 1e6)
u[["psgc", "adm4_name", "flag_km2", "flag_pct"]].round(3).to_csv(
    ROOT / "data/research/processed/cebu_city_kalmaegi_flood_proxy.csv", index=False)
print("polygons", len(g), "city flagged km2", round(u.flag_km2.sum(), 3))
print(u.nlargest(8, "flag_pct")[["adm4_name", "flag_pct", "flag_km2"]].to_string(index=False))
