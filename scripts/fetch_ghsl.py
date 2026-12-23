"""GHSL R2023A built-up surface (100 m, tile R8_C31), summed per barangay for 2000, 2010 and 2020."""
import io, pathlib, zipfile, requests
import geopandas as gpd, numpy as np, rasterio
from rasterio.mask import mask

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "data/research/raw/ghsl"; RAW.mkdir(exist_ok=True)
b = gpd.read_file(ROOT / "data/research/processed/cebu_city_barangays.geojson").to_crs("ESRI:54009")
out = b[["psgc", "adm4_name"]].copy()
for year in (2000, 2010, 2020):
    stem = f"GHS_BUILT_S_E{year}_GLOBE_R2023A_54009_100"
    z = RAW / f"{stem}_V1_0_R8_C31.zip"
    if not z.exists():
        url = f"https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_BUILT_S_GLOBE_R2023A/{stem}/V1-0/tiles/{z.name}"
        r = requests.get(url, timeout=600); r.raise_for_status(); z.write_bytes(r.content)
    tif = next(n for n in zipfile.ZipFile(z).namelist() if n.endswith(".tif"))
    with rasterio.open(f"zip://{z.as_posix()}!{tif}") as src:
        vals = []
        for geom in b.geometry:
            a, _ = mask(src, [geom], crop=True, filled=False, all_touched=False)  # cell-centre rule
            vals.append(float(np.ma.sum(a.astype("float64")) or 0) / 1e6)
    out[f"built_km2_{year}"] = np.round(vals, 4)
    print(year, "city built km2", round(sum(vals), 2), z.stat().st_size)
out["built_change_km2_2000_2020"] = (out.built_km2_2020 - out.built_km2_2000).round(4)
out.to_csv(ROOT / "data/research/processed/cebu_city_builtup_ghsl.csv", index=False)
print(out.nlargest(8, "built_change_km2_2000_2020").to_string(index=False))
