"""M0.5 snapshots: OSM lifestyle places by barangay, OSM mapping history, 2026 weather and air quality.

Saved raw files are reused, so delete them to take a new snapshot.
"""
import collections, csv, json, pathlib, time, requests
import geopandas as gpd

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data/research/raw", ROOT / "data/research/processed"
M05 = RAW / "m05"
M05.mkdir(exist_ok=True)
UA = {"User-Agent": "civic-data-research/0.1"}
b = gpd.read_file(OUT / "cebu_city_barangays.geojson")
w, s, e, n = b.total_bounds

def cached(name, method, url, **kw):
    f = M05 / name
    if not f.exists():
        for wait in (30, 90, 0):
            r = requests.request(method, url, headers=UA, timeout=300, **kw)
            if r.status_code not in (429, 502, 503, 504):
                break
            time.sleep(wait)
        r.raise_for_status()
        f.write_bytes(r.content)
        time.sleep(5)
    return json.loads(f.read_text("utf-8"))

# 1. Places mapped today
box = f"{s:.4f},{w:.4f},{n:.4f},{e:.4f}"
query = (f'[out:json][timeout:180];(nwr["amenity"~"^(cafe|restaurant|fast_food|bar|pub|nightclub|coworking_space)$"]({box});'
         f'nwr["leisure"~"^(fitness_centre|sports_centre|pitch)$"]({box});nwr["sport"~"pickleball|padel|climbing"]({box}););out center tags;')
poi = cached("osm_lifestyle.json", "POST", "https://overpass-api.de/api/interpreter", data={"data": query})

def category(tags):
    if "pickleball" in tags.get("sport", ""):
        return "pickleball_tagged"
    return tags.get("amenity") or tags.get("leisure") or "other"

els = poi["elements"]
pts = gpd.GeoDataFrame(
    {"cat": [category(x["tags"]) for x in els], "name": [x["tags"].get("name", "") for x in els]},
    geometry=gpd.points_from_xy([x.get("lon", x.get("center", {}).get("lon")) for x in els],
                                [x.get("lat", x.get("center", {}).get("lat")) for x in els]), crs=4326)
j = gpd.sjoin(pts, b[["psgc", "adm4_name", "geometry"]], predicate="within")
table = j.pivot_table(index="psgc", columns="cat", values="adm4_name", aggfunc="size", fill_value=0)
table = b[["psgc", "adm4_name"]].set_index("psgc").join(table).fillna(0)
table.to_csv(OUT / "cebu_city_osm_lifestyle_by_barangay.csv")
print("osm base", poi["osm3s"]["timestamp_osm_base"])
print("city totals", j.cat.value_counts().to_dict())
cafes = j[j.cat == "cafe"]
print("cafes named", int((cafes["name"] != "").sum()), "barangays with a mapped cafe", cafes.psgc.nunique())
print("top cafe barangays", cafes.adm4_name.value_counts().head(8).to_dict())
print("pickleball names", j[j.cat == "pickleball_tagged"]["name"].tolist())

# 2. How the OSM cafe count grew (bounding box): measures mapping effort as much as openings
years = {}
for y in (2019, 2022, 2024, 2025, 2026):
    d = cached(f"osm_cafes_{y}.json", "POST", "https://overpass-api.de/api/interpreter",
               data={"data": f'[out:json][timeout:180][date:"{y}-01-01T00:00:00Z"];nwr["amenity"="cafe"]({box});out center;'})
    g = d["elements"]
    q = gpd.GeoSeries(gpd.points_from_xy([x.get("lon", x.get("center", {}).get("lon")) for x in g],
                                         [x.get("lat", x.get("center", {}).get("lat")) for x in g]), crs=4326)
    years[y] = int(q.within(b.union_all()).sum())
print("cafes mapped in the city on 1 January", years)

# 3. Rainfall 2000 to 2026, and 2026 air quality, one point (model output, not gauges)
point = {"latitude": 10.3157, "longitude": 123.8854, "timezone": "Asia/Manila"}
wx = cached("openmeteo_daily.json", "GET", "https://archive-api.open-meteo.com/v1/archive",
            params={**point, "start_date": "2000-01-01", "end_date": "2026-12-20",
                    "daily": "precipitation_sum,temperature_2m_max,apparent_temperature_max"})["daily"]
rain, hot = collections.defaultdict(float), collections.defaultdict(list)
for t, p, a in zip(wx["time"], wx["precipitation_sum"], wx["apparent_temperature_max"]):
    if t[5:] <= "12-20":  # same window every year
        rain[t[:4]] += p or 0
        hot[t[:4]].append(a)
rank = sorted(rain, key=rain.get, reverse=True)
print("rain 1 Jan-20 Dec", {y: round(rain[y]) for y in sorted(rain)[-6:]}, "2026 rank", rank.index("2026") + 1, "of", len(rank))
print("mean 2000-2025", round(sum(v for y, v in rain.items() if y != "2026") / (len(rain) - 1)))
days = sorted(((p or 0, t) for t, p in zip(wx["time"], wx["precipitation_sum"]) if t.startswith("2026")), reverse=True)
print("wettest 2026 days", days[:6])
jul = [(t, p) for t, p in zip(wx["time"], wx["precipitation_sum"]) if "2026-07-29" <= t <= "2026-07-31"]
print("30 July check", jul)

aq = cached("openmeteo_air.json", "GET", "https://air-quality-api.open-meteo.com/v1/air-quality",
            params={**point, "start_date": "2024-01-01", "end_date": "2026-12-20", "hourly": "pm2_5"})["hourly"]
month = collections.defaultdict(list)
for t, v in zip(aq["time"], aq["pm2_5"]):
    if v is not None:
        month[t[:7]].append(v)
print("pm2.5 monthly", {m: round(sum(v) / len(v), 1) for m, v in sorted(month.items()) if m >= "2025-07"})
