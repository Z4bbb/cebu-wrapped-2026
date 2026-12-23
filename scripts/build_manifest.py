"""Write data/research/source-manifest.json: provenance, licence and SHA-256 for every raw file."""
import datetime, hashlib, json, pathlib, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "data/research/raw"
# folder: (publisher / custodian, landing page, licence, reference period)
SOURCES = {
    "hdx-cod-ab": ("NAMRIA and PSA, prepared by UN OCHA", "https://data.humdata.org/dataset/cod-ab-phl", "CC BY-IGO", "valid_from 2025-02-13"),
    "psa-openstat": ("Philippine Statistics Authority", "https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/", "PSA data; reuse terms not reviewed", "2000-2024 by table"),
    "hdx-2020-census-total-population-by-barangay_admin4": ("PSA, distributed by OCHA", "https://data.humdata.org/dataset/2020-census-total-population-by-barangay_admin4", "CC BY", "2020-05-01"),
    "hdx-philippines-2015-census-population-admin4-single-age": ("PSA, distributed by OCHA", "https://data.humdata.org/dataset/philippines-2015-census-population-admin4-single-age", "CC BY", "2015-08-01"),
    "hdx-popn-single-year-age-sex-and-barangay-census-2020": ("PSA, distributed by OCHA", "https://data.humdata.org/dataset/popn-single-year-age-sex-and-barangay-census-2020", "CC BY", "2020-05-01"),
    "hdx-cod-ps-phl": ("PSA, distributed by OCHA", "https://data.humdata.org/dataset/cod-ps-phl", "CC BY-IGO", "projections 2022-2025 (not used)"),
    "noah-hazards": ("Project NOAH (UP); mirror by BetterGov.ph", "https://huggingface.co/datasets/bettergovph/project-noah-hazard-maps", "ODbL 1.0", "modelled scenarios; no event dates"),
    "mgb": ("DENR Mines and Geosciences Bureau", "https://controlmap.mgb.gov.ph/arcgis/rest/services/GeospatialDataInventory_Public", "none stated", "not stated"),
    "eos-kalmaegi": ("Earth Observatory of Singapore", "https://data.humdata.org/dataset/eos-rs-philippines-central-typhoon-kalmaegi-floods-nov-2025", "CC BY 4.0", "image of 2025-11-04"),
    "osm": ("OpenStreetMap contributors (Overpass API)", "https://www.openstreetmap.org/copyright", "ODbL 1.0", "snapshot at retrieval"),
    "open-meteo": ("Open-Meteo historical archive (reanalysis model)", "https://open-meteo.com/en/docs/historical-weather-api", "CC BY 4.0", "2000-01-01 to 2026-12-15"),
    "psa-openstat-cpi": ("Philippine Statistics Authority", "https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__PI/", "PSA data; reuse terms not reviewed", "2018-01 to 2026-11"),
    "m05": ("OpenStreetMap (Overpass) and Open-Meteo", "https://overpass-api.de/ ; https://open-meteo.com/", "ODbL 1.0 (osm_*); CC BY 4.0 (openmeteo_*)", "snapshot 2026-12-22; weather to 2026-12-20"),
    "web": ("News and agency pages; URL per file in _fetch_log.json", "docs/research/M0_5_SOURCE_REGISTER.md", "copyright of each publisher; internal evidence only", "2024-12 to 2026-12"),
    "iem-metar": ("Mactan airport weather reports, archived by Iowa Environmental Mesonet", "https://mesonet.agron.iastate.edu/request/download.phtml", "terms not reviewed; internal evidence only", "2026-07-29 to 2026-07-31"),
}

def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()

# Publisher-side checksums for the NOAH files (Hugging Face LFS object ids).
tree = requests.get("https://huggingface.co/api/datasets/bettergovph/project-noah-hazard-maps/tree/main?recursive=true", timeout=60).json()
lfs = {t["path"].replace("/", "_").replace(" ", "_"): t["lfs"]["oid"] for t in tree if t.get("lfs")}
entries = []
for folder, (publisher, url, licence, period) in SOURCES.items():
    for p in sorted((RAW / folder).glob("*")):
        e = {"path": p.relative_to(ROOT).as_posix(), "publisher": publisher, "source_url": url, "licence": licence,
             "reference_period": period, "retrieved": datetime.date.fromtimestamp(p.stat().st_mtime).isoformat(),
             "bytes": p.stat().st_size, "sha256": sha(p)}
        if folder == "noah-hazards" and p.name in lfs:
            e["matches_publisher_checksum"] = lfs[p.name] == e["sha256"]
        entries.append(e)
(ROOT / "data/research/source-manifest.json").write_text(json.dumps({"raw_files": entries}, indent=1), encoding="utf-8")
print(len(entries), "files;", sum(e["bytes"] for e in entries) // 1_000_000, "MB;",
      "checksum matches:", [e.get("matches_publisher_checksum") for e in entries if "matches_publisher_checksum" in e])
