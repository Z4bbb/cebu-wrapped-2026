"""Fetch Cebu City rows from PSA OpenSTAT (public PXWeb API).

json-stat2 returned a one-element value array for these tables, so the `json` format is used.
"""
import json, pathlib, time, requests

BASE = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/1A/"
OUT = pathlib.Path(__file__).resolve().parents[1] / "data/research/raw/psa-openstat"
OUT.mkdir(parents=True, exist_ok=True)

def meta(table):
    r = requests.get(BASE + table, timeout=60); r.raise_for_status(); time.sleep(4)
    return r.json()

def fetch(table, selection, name):
    q = {"query": [{"code": k, "selection": {"filter": "item", "values": v}} for k, v in selection.items()],
         "response": {"format": "json"}}
    r = requests.post(BASE + table, json=q, timeout=120); r.raise_for_status(); time.sleep(4)
    (OUT / name).write_bytes(r.content)
    return json.loads(r.content.decode("utf-8-sig"))

# The table metadata omits geography values, so read the PSGC codes from a whole-table json-stat2 response.
if not (OUT / "geo_codes.json").exists():
    r = requests.post(BASE + "PO_2024/0071A6DTPH6.px", json={"query": [], "response": {"format": "json-stat2"}}, timeout=120)
    r.raise_for_status(); time.sleep(4)
    index = r.json()["dimension"]["Geographic Location"]["category"]["index"]
    (OUT / "geo_codes.json").write_text(json.dumps([k for k in index if k.startswith("07306")]))
codes = json.loads((OUT / "geo_codes.json").read_text())
labels = requests.post(BASE + "PO_2024/0071A6DTPH6.px", timeout=120, json={
    "query": [{"code": "Geographic Location", "selection": {"filter": "item", "values": codes}},
              {"code": "Parameter", "selection": {"filter": "item", "values": ["0"]}}],
    "response": {"format": "csv"}})
labels.raise_for_status(); time.sleep(4)
(OUT / "0071A6DTPH6_cebu_city_labels.csv").write_bytes(labels.content)
fetch("PO_2024/0071A6DTPH6.px", {"Geographic Location": codes, "Parameter": ["0", "1", "2"]}, "0071A6DTPH6_cebu_city.json")
