"""City-level PSA tables: 2000-2015 totals, 2024 growth/density/age-sex, barangay urban-rural, 2020 age-sex."""
import json, pathlib, re, time, requests

BASE = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/1A/"
OUT = pathlib.Path(__file__).resolve().parents[1] / "data/research/raw/psa-openstat"
TABLES = ["PO_2015/0081A6DTPG0.px", "PO_2024/0201A6DPAG0.px", "PO_2024/0211A6DAPG0.px",
          "PO_2024/0221A6DLPD0.px", "PO_2024/0231A6DPUP0.px", "PO_2020/0031A6DPAG0.px"]

for table in TABLES:
    name = table.split("/")[1].removesuffix(".px")
    r = requests.get(BASE + table, timeout=60); r.raise_for_status(); time.sleep(4)
    q, geo = [], None
    for v in r.json()["variables"]:
        vals, texts = v.get("values"), v.get("valueTexts")
        if vals is None:  # large tables omit geography values; reuse the barangay PSGC codes
            vals = json.loads((OUT / "geo_codes.json").read_text())
        elif v["code"].lower().startswith(("geo", "region", "location")) or any("Cebu" in t for t in texts):
            keep = [x for x, t in zip(vals, texts) if re.search(r"(City of Cebu|Cebu City)", t)]
            vals = keep or vals
        q.append({"code": v["code"], "selection": {"filter": "item", "values": vals}})
    res = requests.post(BASE + table, json={"query": q, "response": {"format": "csv"}}, timeout=120)
    print(table, res.status_code, len(res.content))
    if res.ok:
        (OUT / f"{name}_cebu_city.csv").write_bytes(res.content)
        print(res.content.decode("utf-8-sig", "replace")[:900])
    time.sleep(5)
