"""Download the large static files (boundaries, NOAH hazards, EOS flood proxy). Skips files already present."""
import pathlib, requests

RAW = pathlib.Path(__file__).resolve().parents[1] / "data/research/raw"
HDX = "https://data.humdata.org/dataset/"
NOAH = "https://huggingface.co/datasets/bettergovph/project-noah-hazard-maps/resolve/main/"
FILES = {
    "hdx-cod-ab/phl_admin_boundaries.geojson.zip": HDX + "caf116df-f984-4deb-85ca-41b349d3f313/resource/c1d7bcc8-4f94-4313-ae80-9c0b25d1674d/download/phl_admin_boundaries.geojson.zip",
    "hdx-cod-ab/package_show.json": "https://data.humdata.org/api/3/action/package_show?id=cod-ab-phl",
    "eos-kalmaegi/fpm.zip": HDX + "39b6270c-53f6-4279-aa37-bfb64f6a3dc9/resource/44df7c88-2e12-47e6-842c-f68337139a99/download/eos-rs_20251104_fpm_s1_central_philippines_typhoon_kalmaegi_v0.9.zip",
}
for remote in ("NOAH_License.pdf", "README.md", "Flood/100yr/Cebu.zip", "Flood/25yr/Cebu.zip", "Flood/5yr/Cebu.zip",
               "Landslide/LandslideHazards/Cebu.zip", "Storm Surge/StormSurgeAdvisory4/Cebu.zip"):
    FILES["noah-hazards/" + remote.replace("/", "_").replace(" ", "_")] = NOAH + remote.replace(" ", "%20")

for rel, url in FILES.items():
    dest = RAW / rel
    if dest.exists():
        continue
    dest.parent.mkdir(parents=True, exist_ok=True)
    with requests.get(url, stream=True, timeout=600) as r:
        r.raise_for_status()
        part = dest.with_name(dest.name + ".part")
        with open(part, "wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
        part.rename(dest)
    print(rel, dest.stat().st_size)
