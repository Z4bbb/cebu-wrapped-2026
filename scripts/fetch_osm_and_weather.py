"""OSM features (Overpass) joined to barangays, and daily reanalysis rainfall (Open-Meteo archive)."""
import collections, csv, json, pathlib, time, requests
import geopandas as gpd, shapely

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data/research/raw", ROOT / "data/research/processed"
(RAW / "osm").mkdir(exist_ok=True); (RAW / "open-meteo").mkdir(exist_ok=True)
b = gpd.read_file(OUT / "cebu_city_barangays.geojson")
w, s, e, n = b.total_bounds
bbox = f"{s:.4f},{w:.4f},{n:.4f},{e:.4f}"
UA = {"User-Agent": "civic-data-research/0.1"}

def overpass(query, name):
    f = RAW / "osm" / name
    if not f.exists():
        for wait in (30, 90, 0):
            r = requests.post("https://overpass-api.de/api/interpreter", data={"data": query}, headers=UA, timeout=300)
            if r.status_code not in (502, 503, 504): break
            time.sleep(wait)
        r.raise_for_status(); f.write_bytes(r.content); time.sleep(10)
    return json.loads(f.read_text("utf-8"))

poi = overpass(f'[out:json][timeout:180];(nwr["amenity"~"^(school|college|university|kindergarten|hospital|clinic|doctors|marketplace|police|fire_station|townhall|waste_disposal|recycling|waste_transfer_station)$"]({bbox});'
               f'nwr["leisure"~"^(park|playground|pitch)$"]({bbox});nwr["highway"~"^(street_lamp|bus_stop)$"]({bbox}););out center tags;', "poi.json")
roads = overpass(f'[out:json][timeout:240];way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service)(_link)?$"]({bbox});out tags geom;', "roads.json")
bld = overpass(f'[out:json][timeout:240];way["building"]({bbox});out center qt;', "buildings.json")
print("osm base", poi["osm3s"]["timestamp_osm_base"])

def pts(elements):
    xs = [el.get("lon", el.get("center", {}).get("lon")) for el in elements]
    ys = [el.get("lat", el.get("center", {}).get("lat")) for el in elements]
    return gpd.GeoDataFrame(geometry=gpd.points_from_xy(xs, ys), crs=4326)

def joined(elements, cats):
    g = pts(elements); g["cat"] = cats
    return gpd.sjoin(g, b[["psgc", "adm4_name", "geometry"]], predicate="within")

els = poi["elements"]
j = joined(els, [el["tags"].get("amenity") or el["tags"].get("leisure") or el["tags"].get("highway") for el in els])
table = j.pivot_table(index="psgc", columns="cat", values="adm4_name", aggfunc="size", fill_value=0)
jb = joined(bld["elements"], "building").groupby("psgc").size()
lines = gpd.GeoDataFrame(geometry=[shapely.LineString([(p["lon"], p["lat"]) for p in el["geometry"]])
                                   for el in roads["elements"]], crs=4326).to_crs(32651)
bu = b.to_crs(32651)
km = gpd.overlay(lines, bu[["psgc", "geometry"]], how="intersection", keep_geom_type=True)
km = km.assign(km=km.length / 1000).groupby("psgc").km.sum()
table = b[["psgc", "adm4_name"]].set_index("psgc").join(table).fillna(0)
table["osm_buildings"] = jb; table["osm_road_km"] = km.round(2)
table.fillna(0).to_csv(OUT / "cebu_city_osm_counts_by_barangay.csv")
named = collections.Counter(el["tags"].get("amenity") for el in els if el["tags"].get("name"))
print("city totals", j.cat.value_counts().to_dict())
print("named share (bbox)", dict(named))
print("buildings in city", int(jb.sum()), "road km", round(km.sum(), 1),
      "barangays with no mapped school", int((table.get("school", 0) == 0).sum()))

f = RAW / "open-meteo/daily_cebu_city.json"
if not f.exists():
    r = requests.get("https://archive-api.open-meteo.com/v1/archive", headers=UA, timeout=120, params={
        "latitude": 10.3157, "longitude": 123.8854, "start_date": "2000-01-01", "end_date": "2026-12-15",
        "daily": "precipitation_sum,temperature_2m_max,temperature_2m_mean", "timezone": "Asia/Manila"})
    r.raise_for_status(); f.write_bytes(r.content)
d = json.loads(f.read_text())["daily"]
year, gaps = collections.defaultdict(float), 0
for t, p in zip(d["time"], d["precipitation_sum"]):
    gaps += p is None; year[t[:4]] += p or 0
print("rain days", len(d["time"]), "missing", gaps, {k: round(v) for k, v in year.items() if k >= "2018"})
print("2025-11-03..05", [(t, p) for t, p in zip(d["time"], d["precipitation_sum"]) if "2025-11-03" <= t <= "2025-11-05"])
