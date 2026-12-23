"""Download selected HDX resources, keeping each dataset's CKAN metadata next to its files."""
import json, pathlib, requests

RAW = pathlib.Path(__file__).resolve().parents[1] / "data/research/raw"
DATASETS = ["2020-census-total-population-by-barangay_admin4", "philippines-2015-census-population-admin4-single-age",
            "popn-single-year-age-sex-and-barangay-census-2020", "cod-ps-phl"]
for name in DATASETS:
    r = requests.get("https://data.humdata.org/api/3/action/package_show", params={"id": name}, timeout=60)
    r.raise_for_status(); pkg = r.json()["result"]
    d = RAW / f"hdx-{name}"; d.mkdir(exist_ok=True)
    (d / "package_show.json").write_bytes(r.content)
    print(name, "|", pkg.get("license_title"), "|", pkg.get("caveats"))
    for res in pkg["resources"]:
        fn = pathlib.Path(res["url"]).name
        if name == "cod-ps-phl" and not res["name"].startswith(("phl_admpop_2022", "phl_admpop_adm4")):
            continue
        body = requests.get(res["url"], timeout=600).content
        (d / fn).write_bytes(body)
        print("   ", fn, len(body))
