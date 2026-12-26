"""M1: build publication-ready files and the metrics register from processed data and saved pages.

Run after analyze_cpi.py. Outputs:
  data/publication/barangay_profiles.json
  data/publication/cost_of_living.json
  data/publication/barangays.geojson
  data/publication/barangay_mentions.json
  data/publication/timeline.json
  data/publication/metrics.csv
  docs/research/M1_VALIDATED_METRICS.md
The script stops if a check fails or if a press figure's wording is not in its saved article.
"""
import csv, datetime, functools, glob, hashlib, html, json, math, pathlib, re
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, P = ROOT / "data/research/raw", ROOT / "data/research/processed"
PUB = ROOT / "data/publication"
PUB.mkdir(exist_ok=True)
ALL_MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
FULL = ("January February March April May June July August September October November December").split()
YEAR, BASE = "2026", "2025"
CPI_TABLE_DATE = "2026-12-04"  # "last updated" shown by PSA OpenSTAT; change when the tables are refetched
_index = pd.read_csv(P / "cebu_city_cpi.csv", dtype={"year": str}, usecols=["year", "period", "measure"])
MONTHS = [m for m in ALL_MONTHS if m in set(_index[(_index.year == YEAR) & (_index.measure == "index")].period)]
LAST = len(MONTHS) - 1
SPAN = f"{MONTHS[0]}-{MONTHS[LAST]} {YEAR} vs {MONTHS[0]}-{MONTHS[LAST]} {BASE}"
CITY_PSGC = "0730600000"
checks = {}


def check(name, ok, detail=""):
    assert ok, f"{name}: {detail}"
    checks[name] = detail or "ok"


# PSA's register calls barangay 0730600022 "Central"; the city, the power company and the press call it Santo Ni\u00f1o.
SHOWN = {"Central": "Santo Ni\u00f1o (Central)"}


def day(path):
    return datetime.date.fromtimestamp(path.stat().st_mtime).isoformat()


# ---------------------------------------------------------------- barangay profiles
def read(name):
    return pd.read_csv(P / name, dtype={"psgc": str})


hist = read("cebu_city_barangay_population_history.csv")
pop = read("cebu_city_barangay_population_2024.csv")
dens = read("cebu_city_barangay_density_2024.csv")
haz = read("cebu_city_barangay_hazard_area_share.csv")
ids = set(hist.psgc)
check("80 barangays", len(ids) == 80, "80 unique PSGC codes")
for label, t in (("population 2024", pop), ("density", dens), ("hazard", haz)):
    check(f"ids match: {label}", set(t.psgc) == ids and len(t) == 80, "80 of 80")
for year, total in ((2015, 922611), (2020, 964169), (2024, 965332)):
    check(f"barangays sum to city total {year}", int(hist[f"population_{year}"].sum()) == total, f"{total}")


def age_groups(rows):
    """rows: iterable of (psgc, {age: count}); age 80 stands for 80 and over."""
    out = {}
    for psgc, ages in rows:
        total = sum(ages.values())
        young = sum(v for a, v in ages.items() if a < 15)
        old = sum(v for a, v in ages.items() if a >= 65)
        out[psgc] = {"total": int(total), "age_0_14": int(young), "age_15_64": int(total - young - old),
                     "age_65_plus": int(old)}
    return out


def city_ages():
    """The city's rows of a national workbook that takes over a minute to parse. Kept beside it until the file changes."""
    book = next((RAW / "hdx-popn-single-year-age-sex-and-barangay-census-2020").glob("*.xlsx"))
    stat = book.stat()
    kept = book.with_name(f"_cebu_rows_{stat.st_size}_{stat.st_mtime_ns}.pkl")
    if not kept.exists():
        t = pd.read_excel(book, sheet_name="Brgy_adm4")
        t[t.BgyCode_old.astype(str).str.startswith("PH072217")].to_pickle(kept)
    return pd.read_pickle(kept)


x = city_ages()


def age_of(col):
    if col in ("Under 1_M", "Under 1_F"):
        return 0
    m = re.match(r"(\d+)( and Over)?_[MF]$", col)
    return int(m.group(1)) if m else None


cols = {c: age_of(str(c)) for c in x.columns if age_of(str(c)) is not None}
rows2020 = []
for _, r in x.iterrows():
    ages = {}
    for c, a in cols.items():
        ages[a] = ages.get(a, 0) + r[c]
    check_total = int(r["Total_MF"]) if "Total_MF" in x.columns else None
    assert sum(ages.values()) == check_total, (r.Bgy, sum(ages.values()), check_total)
    rows2020.append(("0730600" + str(r.BgyCode_old)[-3:], ages))
a2020 = age_groups(rows2020)

csv2015 = next((RAW / "hdx-philippines-2015-census-population-admin4-single-age").glob("*.csv"))
rows2015 = []
with csv2015.open(encoding="latin-1", newline="") as fh:
    reader = csv.reader(fh)
    head = next(reader)
    agecols = {i: int(re.search(r"\d+", h).group()) if "Under" not in h else 0
               for i, h in enumerate(head) if re.match(r"^[FM](Under_1|\d+(_Over)?)$", h)}
    for r in reader:
        if r[4] == "PH072217000":
            ages = {}
            for i, a in agecols.items():
                ages[a] = ages.get(a, 0) + int(r[i].replace(",", "") or 0)
            rows2015.append(("0730600" + r[6][-3:], ages))
a2015 = age_groups(rows2015)
for year, table in ((2015, a2015), (2020, a2020)):
    check(f"age file {year} covers 80 barangays", set(table) == ids, "80 of 80")
    diff = {p: table[p]["total"] - int(hist.set_index("psgc").loc[p, f"population_{year}"]) for p in ids}
    checks[f"age file {year} minus census population"] = {
        "city_sum": sum(diff.values()), "barangays_differing": sum(d != 0 for d in diff.values()),
        "largest_abs": max(abs(d) for d in diff.values())}

merged = (hist.merge(pop[["psgc", "household_population_2024", "households_2024"]], on="psgc")
          .merge(dens[["psgc", "area_km2_computed", "density_per_km2"]], on="psgc")
          .merge(haz.drop(columns="name"), on="psgc"))
merged["household_size"] = (merged.household_population_2024 / merged.households_2024).round(2)
merged["flood100_medium_high_pct"] = (merged.flood_100yr_L2_pct + merged.flood_100yr_L3_pct).round(2)
merged["flood5_medium_high_pct"] = (merged.flood_5yr_L2_pct + merged.flood_5yr_L3_pct).round(2)
merged["landslide_medium_high_pct"] = (merged.landslide_L2_pct + merged.landslide_L3_pct).round(2)
merged["storm_surge_ssa4_any_pct"] = (merged[[f"storm_surge_ssa4_L{i}_pct" for i in (1, 2, 3)]].sum(axis=1)).round(2)
check("hazard shares within 0-100",
      merged.filter(regex="^(flood|landslide|storm).*_pct$").apply(lambda c: c.between(0, 100.01).all()).all())

flags = {"Cogon Ramos": ["population_series_anomaly"]}
ranked = ["population_2024", "density_per_km2", "pct_change_2015_2024", "flood100_medium_high_pct",
          "landslide_medium_high_pct"]
ranks = {c: merged[c].rank(ascending=False, method="min").astype(int) for c in ranked}
profiles = []
for i, r in merged.iterrows():
    age = {str(y): {k: round(100 * t[r.psgc][k] / t[r.psgc]["total"], 1) for k in ("age_0_14", "age_15_64", "age_65_plus")}
           for y, t in ((2015, a2015), (2020, a2020))}
    profiles.append({
        "psgc": r.psgc, "name": SHOWN.get(r["name"], r["name"]),
        "population": {str(y): int(r[f"population_{y}"]) for y in (2015, 2020, 2024)},
        "change_2015_2024_pct": float(r.pct_change_2015_2024),
        "change_2020_2024_pct": float(r.pct_change_2020_2024),
        "households_2024": int(r.households_2024), "household_size_2024": float(r.household_size),
        "age_share_pct": age,
        "land_area_km2_computed": round(float(r.area_km2_computed), 4),
        "density_per_km2_2024_derived": int(r.density_per_km2),
        "modeled_exposure_area_pct": {
            "flood_5yr_medium_high": float(r.flood5_medium_high_pct),
            "flood_100yr_medium_high": float(r.flood100_medium_high_pct),
            "landslide_medium_high": float(r.landslide_medium_high_pct),
            "storm_surge_ssa4_any": float(r.storm_surge_ssa4_any_pct)},
        "rank_of_80": {c: int(ranks[c][i]) for c in ranked},
        "flags": flags.get(r["name"], []),
    })

FIELDS = {
    "population": {"years": [2015, 2020, 2024], "class": "official measurement", "level": "A", "source": ["S01", "S03", "S04"]},
    "households_2024": {"years": [2024], "class": "official measurement", "level": "A", "source": ["S01"]},
    "age_share_pct": {"years": [2015, 2020], "class": "official measurement", "level": "A", "source": ["S04", "S05"]},
    "land_area_km2_computed": {"years": ["boundary version"], "class": "derived from official boundaries", "level": "A", "source": ["S06"]},
    "density_per_km2_2024_derived": {"years": [2024], "class": "derived estimate", "level": "A", "source": ["S01", "S06"]},
    "modeled_exposure_area_pct": {"years": ["model, not an event year"], "class": "modeled", "level": "A/PROXY", "source": ["S07"]},
}
(PUB / "barangay_profiles.json").write_text(json.dumps({
    "city_psgc": CITY_PSGC, "barangays": len(profiles), "fields": FIELDS,
    "city": {"population": {str(y): int(hist[f"population_{y}"].sum()) for y in (2015, 2020, 2024)},
             "households_2024": int(merged.households_2024.sum()),
             "household_size_2024": round(float(merged.household_population_2024.sum() / merged.households_2024.sum()), 2),
             "age_share_pct": {str(y): {k: round(100 * sum(t[p][k] for p in ids) / sum(t[p]["total"] for p in ids), 1)
                                        for k in ("age_0_14", "age_15_64", "age_65_plus")}
                               for y, t in ((2015, a2015), (2020, a2020))}},
    "notes": ["No value here describes 2026.",
              "Exposure is the share of barangay land inside a modeled hazard zone, not damage or people affected.",
              "Hazard layer is Project NOAH (ODbL 1.0); this derived table carries the same licence obligations."],
    "profiles": profiles}, ensure_ascii=False, indent=1), encoding="utf-8")

# ---------------------------------------------------------------- web boundaries
import geopandas as gpd, shapely

full = gpd.read_file(P / "cebu_city_barangays.geojson").to_crs(32651)
check("boundary ids match", set(full.psgc) == ids and len(full) == 80, "80 of 80")
simple = shapely.coverage_simplify(full.geometry.values, 15)  # metres; keeps shared edges shared
drift = max(abs(s.area - g.area) / g.area for s, g in zip(simple, full.geometry))
check("simplified boundaries keep area", drift < 0.05 and all(g.is_valid and not g.is_empty for g in simple),
      f"largest area change {drift:.1%}")
web = gpd.GeoDataFrame({"psgc": full.psgc, "name": full.psgc.map(dict(zip(hist.psgc, hist["name"].replace(SHOWN))))},
                       geometry=simple, crs=32651).to_crs(4326)
(PUB / "barangays.geojson").write_text(web.to_json(drop_id=True, to_wgs84=False), encoding="utf-8")

# ---------------------------------------------------------------- cost of living
cpi = pd.read_csv(P / "cebu_city_cpi.csv", dtype={"year": str})
cpi["geo"] = cpi.geography.str.upper().map(lambda g: "Philippines" if "PHIL" in g else "Cebu City")
cpi["code"] = cpi.commodity.str.split(" - ").str[0]


def series(geo, group, code, year, measure="index"):
    s = cpi[(cpi.geo == geo) & (cpi.household_group == group) & (cpi.code == code)
            & (cpi.year == year) & (cpi.measure == measure) & cpi.period.isin(MONTHS)]
    return s.set_index("period").value.reindex(MONTHS)


def change(geo, group, code, a="2025", b="2026"):
    return round(float((series(geo, group, code, b).mean() / series(geo, group, code, a).mean() - 1) * 100), 1)


ITEMS = [("0", "All items"), ("01", "Food and non-alcoholic drinks"), ("01.1.7", "Vegetables, root crops and pulses"),
         ("01.1.1.12", "Rice"), ("01.1.3", "Fish and seafood"), ("04.5.1", "Electricity"), ("04.5.2", "Gas (incl. LPG)"),
         ("07.2.2.1", "Diesel"), ("07.2.2.2", "Gasoline")]
comparison = []
for group in ("all", "bottom30"):
    for code, label in ITEMS:
        if group == "bottom30" and code not in ("01", "01.1.7", "01.1.1.12", "01.1.3"):
            continue
        comparison.append({"id": f"COL-{len(comparison) + 1:02d}", "household_group": group, "code": code, "label": label,
                           "cebu_city_pct": change("Cebu City", group, code),
                           "philippines_pct": change("Philippines", group, code)})

# monthly year-on-year: PSA's published rate, cross-checked against the rate rebuilt from the index
monthly, worst = [], 0.0
for geo in ("Cebu City", "Philippines"):
    for group, code in (("all", "0"), ("all", "01"), ("all", "01.1.7"), ("all", "07.2.2.1"), ("bottom30", "01")):
        published = series(geo, group, code, "2026", "yoy_percent")
        rebuilt = (series(geo, group, code, "2026") / series(geo, group, code, "2025") - 1) * 100
        worst = max(worst, float((published - rebuilt).abs().max()))
        monthly.append({"geography": geo, "household_group": group, "code": code,
                        "yoy_pct": {m: round(float(published[m]), 1) for m in MONTHS}})
check("published year-on-year rates match index", worst <= 0.15, f"largest gap {worst:.2f} points")

con = pd.read_csv(P / "cebu_city_cpi_contributions.csv")
city = con[(con.geography == "Cebu City") & (con.household_group == "all")].set_index("code")
parts = {"Food and non-alcoholic drinks": "01", "Housing, water, electricity and fuels": "04", "Transport": "07",
         "Restaurants and accommodation": "11"}
contrib = [{"id": f"COL-CON-{n}", "label": k, "points": float(city.loc[v, "contribution_points"])}
           for n, (k, v) in enumerate(parts.items(), 1)]
total = float(city[city.is_division.astype(bool)].contribution_points.sum())
contrib.append({"id": f"COL-CON-{len(parts) + 1}", "label": "Everything else", "points": round(total - sum(c["points"] for c in contrib), 2)})
check("contributions add up to headline", abs(total - change("Cebu City", "all", "0")) < 0.1, f"{total:.2f}")

meta = RAW / "psa-openstat-cpi/cpi_index.json"
(PUB / "cost_of_living.json").write_text(json.dumps({
    "period": f"{FULL[0]}-{FULL[LAST]} {YEAR} compared with {FULL[0]}-{FULL[LAST]} {BASE}",
    "year": int(YEAR), "base_year": int(BASE), "months": MONTHS, "table_date": CPI_TABLE_DATE,
    "base": "2018=100", "source": "PSA OpenSTAT", "retrieved": day(meta),
    "comparison": comparison, "monthly_year_on_year": monthly,
    "contributions_to_cebu_city_all_items_points": contrib,
    "notes": ["Rates of change, not price levels: they do not say Cebu City is more expensive than elsewhere.",
              "The city rent index did not move in 2025 or 2026 and the water index rose sharply; neither is shown as a finding.",
              "Bottom-30% all-items figure is withheld: it rests on an LPG weight that looks implausible."],
}, indent=1), encoding="utf-8")


# ---------------------------------------------------------------- metrics register
@functools.lru_cache(maxsize=None)
def page_text(name):
    f = RAW / "web" / name
    if f.suffix == ".pdf":
        import pypdf
        return " ".join(" ".join(p.extract_text() or "" for p in pypdf.PdfReader(f).pages).split())
    s = f.read_text("utf-8", errors="replace")
    for _ in range(2):
        s = html.unescape(s.replace("\\u003c", "<").replace("\\u003e", ">"))
    return " ".join(re.sub(r"<[^>]+>", " ", s).split())


fetched = {e["id"]: e for e in json.loads((RAW / "web/_fetch_log.json").read_text("utf-8"))}

fetched.update({f"m3/{e['id']}": e for e in json.loads((RAW / "web/m3/_fetch_log.json").read_text("utf-8"))})

fetched.update({f"m4/{e['id']}": e for e in json.loads((RAW / "web/m4/_fetch_log.json").read_text("utf-8"))})

fetched.update({f"m5/{e['id']}": e for e in json.loads((RAW / "web/m5/_fetch_log.json").read_text("utf-8"))})

fetched.update({f"m6/{e['id']}": e for e in json.loads((RAW / "web/m6/_fetch_log.json").read_text("utf-8"))})

fetched.update({f"m7/{e['id']}": e for e in json.loads((RAW / "web/m7/_fetch_log.json").read_text("utf-8"))})

fetched.update({f"m8/{e['id']}": e for e in json.loads((RAW / "web/m8/_fetch_log.json").read_text("utf-8"))})

fetched.update({f"m9/{e['id']}": e for e in json.loads((RAW / "web/m9/_fetch_log.json").read_text("utf-8"))})

fetched.update({f"m10/{e['id']}": e for e in json.loads((RAW / "web/m10/_fetch_log.json").read_text("utf-8"))})

def published_on(name):
    s = (RAW / "web" / name).read_text("utf-8", errors="replace") if name.endswith("html") else ""
    m = re.search(r'"datePublished"\s*:\s*"([^"]+)"', s)
    return m.group(1) if m else "not recorded"


M = []
COLS = ["id", "story", "name", "value", "unit", "geography", "reference_period", "published_or_updated", "collected",
        "source", "url", "evidence_level", "data_class", "method", "limitations", "verification", "eligibility"]


def add(**k):
    M.append({c: k.get(c, "") for c in COLS})


PSA = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2M/PI/"
CPI_URL = PSA + "CPI/2018NEW/0012M4ACP22.px"
B30_URL = PSA + "BIH/2018NEW/0022M4ABIR1.px"
CPI_METHOD = f"Mean of monthly index, {SPAN}, minus 1"
CPI_LIMIT = "Rate of change, not a price level. City sample; basket fixed at 2018 weights."
for n, c in enumerate(comparison, 1):
    b30 = c["household_group"] == "bottom30"
    for geo, key in (("Cebu City", "cebu_city_pct"), ("Philippines", "philippines_pct")):
        extra = ""
        if c["code"] == "0":
            extra = " Includes a rent index that did not move (about 17% of the basket) and a water index we could not confirm; the city total is sensitive to both." if geo == "Cebu City" else ""
        add(id=f"COL-{n:02d}-{'CC' if geo == 'Cebu City' else 'PH'}", story="cost-of-living",
            name=f"{c['label']}: price change{' (poorest 30%)' if b30 else ''}", value=c[key], unit="percent",
            geography=geo, reference_period=SPAN, published_or_updated=f"table dated {CPI_TABLE_DATE}",
            collected=day(meta), source="PSA OpenSTAT CPI (2018=100)", url=B30_URL if b30 else CPI_URL,
            evidence_level="A", data_class="official measurement (our average)", method=CPI_METHOD,
            limitations=CPI_LIMIT + extra,
            verification="Reproduced by scripts/build_publication.py; monthly rates match PSA's published rates",
            eligibility="eligible with caveat" if c["code"] in ("0", "01.1.7") else "eligible")
for geo, short in (("Cebu City", "CC"), ("Philippines", "PH")):
    v = round(float(series(geo, "all", "0", YEAR, "yoy_percent")[MONTHS[LAST]]), 1)
    add(id=f"COL-YOY-{short}", story="cost-of-living", name=f"All items: {FULL[LAST]} inflation rate", value=v, unit="percent",
        geography=geo, reference_period=f"{MONTHS[LAST]} {YEAR} vs {MONTHS[LAST]} {BASE}", published_or_updated=f"table dated {CPI_TABLE_DATE}",
        collected=day(meta), source="PSA OpenSTAT", url=PSA + "CPI/2018NEW/0012M4ACP23.px", evidence_level="A",
        data_class="official measurement", method="As published", limitations=CPI_LIMIT,
        verification="Index rebuild; Cebu City value also reported by SunStar citing the provincial PSA office" if short == "CC" else "Index rebuild",
        eligibility="eligible")
for n, c in enumerate(contrib, 1):
    add(id=f"COL-CON-{n}", story="cost-of-living", name=f"Share of the rise from: {c['label']}", value=c["points"],
        unit="percentage points", geography="Cebu City", reference_period=SPAN,
        published_or_updated=f"table dated {CPI_TABLE_DATE}", collected=day(meta), source="PSA OpenSTAT indices and weights",
        url=PSA + "CPI/2018NEW/0012M4ACP25.px", evidence_level="A", data_class="derived by us",
        method="Weight share x index change / previous all-items index", limitations="Approximate; depends on 2018 weights.",
        verification="Weighted divisions rebuild PSA's all-items index within 0.05 points", eligibility="eligible")


for mid, code, label in (("VEG", "01.1.7", "Vegetables, root crops and pulses"), ("RICE", "01.1.1.12", "Rice")):
    for suffix, column, what, unit in (("SHARE", "basket_share_pct", "share of the city's price basket", "percent"),
                                       ("CON", "contribution_points", "points added to the all-items rise", "percentage points")):
        add(id=f"COL-{mid}-{suffix}", story="cost-of-living", name=f"{label}: {what}",
            value=round(float(city.loc[code, column]), 2), unit=unit, geography="Cebu City", reference_period=SPAN,
            published_or_updated=f"table dated {CPI_TABLE_DATE}", collected=day(meta),
            source="PSA OpenSTAT indices and weights", url=PSA + "CPI/2018NEW/0012M4ACP25.px", evidence_level="A",
            data_class="derived by us", method="From PSA 2018 basket weights", limitations="Basket weights date from 2018.",
            verification="Weighted divisions rebuild PSA's all-items index", eligibility="eligible")


def press(mid, story, name, value, unit, geo, period, file, quote, source, level="B",
          cls="press-relayed official figure", limits="", verify="Wording found in saved page", elig="eligible with caveat", method="As reported"):
    check(f"saved wording {mid}", quote in page_text(file), quote[:60])
    pid = file.rsplit(".", 1)[0]
    add(id=mid, story=story, name=name, value=value, unit=unit, geography=geo, reference_period=period,
        published_or_updated=published_on(file), collected=fetched[pid]["retrieved"], source=source,
        url=fetched[pid]["url"], evidence_level=level, data_class=cls, method=method, limitations=limits,
        verification=verify, eligibility=elig)


press("BIN-01", "binaliw", "Deaths", 36, "people", "Barangay Binaliw, Cebu City", "8-18 Jan 2026", "binaliw.html",
      "stood at 36", "Inquirer, citing Councilor Dave Tumulak (city disaster committee chair)",
      limits="No official final report with a death count located.", verify="GMA reports the same total citing the fire bureau",
      elig="eligible")
press("BIN-02", "binaliw", "Injured", 18, "people", "Barangay Binaliw, Cebu City", "as of 18 Jan 2026", "binaliw.html",
      "18 others were injured", "Inquirer, citing Councilor Dave Tumulak",
      limits="Earlier counts were 12 (12 Jan, DSWD).")
press("BIN-03", "binaliw", "Persons recorded as affected in the barangay", 54, "people", "Barangay Binaliw", "as of 22 Jan 2026",
      "binaliw-dromic.pdf", "A total of 54 persons are affected", "DSWD DROMIC Report #2", level="A",
      cls="official measurement", limits="DSWD's assistance count, not a casualty count.", elig="eligible")
press("BIN-04", "binaliw", "Search and retrieval concluded (official report)", "21 Jan 2026", "date", "Barangay Binaliw",
      "Jan 2026", "binaliw-dromic.pdf", "On 21 January 2026, SRR operations", "DSWD DROMIC Report #2", level="A",
      cls="official record", limits="Press reports the last missing person was found on 18 Jan.", elig="eligible")
press("BIN-05", "binaliw", "Daily intake cap after the closure order was lifted", 500, "metric tons per day",
      "Binaliw landfill", "reported Aug 2026", "binaliw-lifted.html", "500 metric tons", "SunStar, citing the mayor's chief of staff and DENR conditions",
      limits="Current operating status must be rechecked before publication.")
press("DEN-01", "dengue", "Reported cases", 4732, "cases", "Cebu City", "4 Jan-14 Nov 2026", "dengue-nov.html",
      "Cebu City logged 4,732 cases and 22 deaths", "Tribune, citing DOH Central Visayas",
      limits="Not full-year. No same-period 2025 city figure found. BusinessMirror carries the same figures (search result only).")
press("DEN-02", "dengue", "Deaths", 22, "deaths", "Cebu City", "4 Jan-14 Nov 2026", "dengue-nov.html",
      "Cebu City logged 4,732 cases and 22 deaths", "Tribune, citing DOH Central Visayas",
      limits="Deaths can be revised after review.")
press("DEN-03", "dengue", "Reported cases, early September comparison", 2456, "cases", "Cebu City", "1 Jan-5 Sep 2026",
      "dengue.html", "2,456", "SunStar, citing City Health Department data",
      limits="City Health Department series; do not chain with the DOH-7 figure.")
press("DEN-04", "dengue", "Reported cases, same season a year earlier", 1516, "cases", "Cebu City", "Jan 2025-6 Sep 2025",
      "dengue-2025.html", "1,516", "GMA Regional TV, citing City Health Department",
      limits="One day longer than the 2026 window. SunStar cites 1,485 for the 2025 period.")
press("BIN-06", "binaliw", "Volunteer rescuer who also died", 1, "person", "Barangay Binaliw, Cebu City", "reported Aug 2026",
      "binaliw-lifted.html", "36 workers and one volunteer rescuer", "SunStar",
      limits="Not part of the 36 found at the site. Name and date of death are not published by this project.")
press("DEN-05", "dengue", "Deaths, early September comparison", 20, "deaths", "Cebu City", "1 Jan-5 Sep 2026",
      "dengue.html", "20 dengue-related deaths", "SunStar, citing City Health Department data",
      limits="City Health Department series; do not chain with the DOH-7 figure.")
press("DEN-06", "dengue", "Deaths, same season a year earlier", 7, "deaths", "Cebu City", "Jan 2025-6 Sep 2025",
      "dengue-2025.html", "with seven fatalities", "GMA Regional TV, citing City Health Department",
      limits="One day longer than the 2026 window.")
press("DEN-07", "dengue", "Deaths, same season a year earlier, as reported in 2026", 6, "deaths", "Cebu City", "Jan-early Sep 2025",
      "dengue.html", "more than triple the six deaths recorded during the same period last year", "SunStar, citing City Health Department data",
      limits="GMA Regional TV reported seven (DEN-06) in September 2025. We give both.")
press("DEN-08", "dengue", "Reported cases, province", 8882, "cases", "Cebu Province (without Cebu City)", "1 Jan-20 Nov 2026",
      "m10/dengue-province.html", "8,882 cases and 59 deaths from Jan. 1 to Nov. 20", "The Freeman, citing the Provincial Health Office",
      limits="The province's own count, for its 50 towns and component cities. Never added to the city's figures.")
press("DEN-09", "dengue", "Deaths, province", 59, "deaths", "Cebu Province (without Cebu City)", "1 Jan-20 Nov 2026",
      "m10/dengue-province.html", "8,882 cases and 59 deaths from Jan. 1 to Nov. 20", "The Freeman, citing the Provincial Health Office",
      limits="DOH Central Visayas had 40 for the province to 14 November. A later total of 63 to 28 November was seen only in a search excerpt, so it is not used.")
DROMIC = "DSWD situation report"
HOUSED = "Counts people inside evacuation centers only."
press("DIS-01", "displaced", "People still in evacuation centers after Typhoon Tino", 190, "people", "Cebu City", "5 Oct 2026, 6 p.m.",
      "m10/tino-oct.pdf", "City of Cebu 123 1 7,413 38 30,777 190", DROMIC + " no. 83, Annex B", level="A", cls="official record",
      limits="In one center, 38 families. " + HOUSED, elig="eligible")
press("DIS-02", "displaced", "People still in evacuation centers after Typhoon Tino, in May", 1199, "people", "Cebu City", "13 May 2026, 6 p.m.",
      "m10/tino-may.pdf", "City of Cebu 122 11 7,375 300 30,587 1,199", DROMIC + " no. 76, Annex B", level="A", cls="official record",
      limits="In 11 centers, 300 families. " + HOUSED, elig="eligible")
press("DIS-03", "displaced", "People still displaced by the earthquake of 30 September 2025", 10234, "people", "Cebu Province", "17 Sep 2026, 6 p.m.",
      "m10/quake-sep.pdf", "Cebu 6,723 2,645 25,744 10,234", DROMIC + " no. 56, Annex F", level="A", cls="official record",
      limits="Those in evacuation centers and those staying with relatives or friends. 9,049 are in Daanbantayan. None are listed in Cebu City.", elig="eligible")
press("DIS-04", "displaced", "People still in evacuation centers after the earthquake", 753, "people", "Cebu Province", "17 Sep 2026, 6 p.m.",
      "m10/quake-sep.pdf", "Cebu 21 2 1,720 160 6,857 753", DROMIC + " no. 56, Annex B", level="A", cls="official record",
      limits="In two centers, in Bogo and San Remigio.", elig="eligible")
press("PWR-15", "power", "Regional council asked the President to declare a state of power emergency", "30 Sep 2026", "date", "Cebu and Bohol", "30 Sep 2026",
      "m10/power-insider.html", "has urged President Ferdinand Marcos Jr. to declare a state of power emergency in Cebu and Bohol", "InsiderPH", cls="press report",
      limits="A request, not a declaration. The Daily Tribune wrote that the council 'declared' it, and that it needs formal action by the Office of the President. No report of that action found by 26 December 2026.")
check("the power emergency still needed the President", "will require formal action by the Office of the President" in page_text("m10/power-tribune.html"))
press("SPT-03", "pastimes", "Expected runners, Governor's Zero Hunger Run", 3500, "runners expected", "Cebu City", "2 Aug 2026",
      "run-zerohunger.html", "3,500 runners are expected", "CDN, citing the Cebu Provincial Sports Commission", cls="organiser count",
      limits="Expected the day before the race, not a count of sign-ups or finishers.")
press("SPT-04", "pastimes", "Runners at the NUSTAR Run", 3000, "runners (over)", "Cebu City", "23 Aug 2026",
      "run-nustar.html", "3,000 runners", "CDN", cls="organiser count",
      limits="Reported turnout, given as 'over 3,000'.")
press("SPT-05", "pastimes", "Pickleball venues listed in Cebu City", 67, "venues listed", "Cebu City", "as of 23 Dec 2026",
      "pb-venues.html", "Cebu City", "PickleSportsHub directory (CC BY 4.0)", cls="directory listing",
      limits="A directory, not a census. Venues may open, close or be missed.")
press("SPT-06", "pastimes", "Courts at listed pickleball venues in Cebu City", 114, "courts listed", "Cebu City", "as of 23 Dec 2026",
      "pb-venues.html", "Cebu City", "PickleSportsHub directory (CC BY 4.0)", cls="directory listing",
      limits="Only venues that state a court count are included.")
# the figures must still be in the Cebu City row of the saved table
check("saved table SPT-05/06", bool(re.search(r"Cebu City\W+Cebu\W+67\W+114\b", page_text("pb-venues.html"))), "Cebu City row 67 venues 114 courts")
press("SPT-07", "pastimes", "Projected runners, Cebu International Marathon", 8000, "runners (up to, projected)", "Cebu City", "12 Jul 2026",
      "run-cim.html", "projecting up to 8,000 runners", "Manila Times, citing the organisers", cls="organiser projection",
      limits="Projected at the May launch, all distances. No sign-up or finisher count was found.")
press("SPT-08", "pastimes", "Expected runners, NU Cebu Bulldogs Run", 2000, "runners expected", "Cebu City", "21 Feb 2026",
      "m3/bulldogs.html", "About 2,000 runners are expected", "SunStar, citing the organisers", cls="organiser projection",
      limits="Pre-race expectation, not sign-ups.")
press("SPT-09", "pastimes", "Expected runners, Yakult 10-Miler Cebu", 3000, "runners expected", "Cebu City", "23 Aug 2026",
      "m3/yakult.html", "3,000 runners are expected", "SunStar, citing the organisers", cls="organiser projection",
      limits="Expectation and stated cap, not sign-ups.")
press("SPT-10", "pastimes", "Target runners, Keep Going Cebu City Run", 2500, "runners (target)", "Cebu City", "15 Nov 2026",
      "m3/keepgoing.html", "2,500-participant", "Manila Times", cls="organiser projection",
      limits="A target; no report after the date was found.")
for mid, name, value, unit, period, file, quote, source, cls, limits in [
    ("HAZ-01", "Air Quality Index, first haze suspension day", 215, "AQI", "2 Sep 2026", "m4/haze-start.html", "215",
     "SunStar, citing EMB 7", "official measurement", "One Metro Cebu monitoring station."),
    ("HAZ-02", "Air Quality Index", 252, "AQI", "3 Sep 2026", "m4/haze-resume.html", "AQI of 252",
     "MyTV, citing EMB 7", "official measurement", "One Metro Cebu station; later exceeded."),
    ("HAZ-03", "Air Quality Index, highest reported", 296, "AQI", "20 Sep 2026", "m4/haze-peak.html", "296",
     "SunStar", "press report", "Metro Cebu index; a record when reported."),
]:
    press(mid, "haze", name, value, unit, "Metro Cebu", period, file, quote, source, cls=cls, limits=limits)
for mid, name, value, period, file, quote, limits in [
    ("FIE-01", "Crowd estimate, Walk with Jesus", 240000, "8 Jan 2026", "m4/walk.html", "240,000",
     "City disaster office estimate relayed by police. Foot procession only; not unique residents."),
    ("FIE-02", "Crowd estimate, Walk with Jesus, a year earlier", 160000, "Jan 2025", "m4/walk.html", "160,000",
     "Police estimate for the same procession. The 2026 figure is the disaster office's, so the difference is not a measured rise."),
    ("FIE-03", "Crowd estimate, solemn foot procession", 1900000, "17 Jan 2026", "m4/procession.html", "1.9 million",
     "City officials' estimate."),
    ("FIE-04", "Crowd estimate, solemn foot procession, a year earlier", 1400000, "Jan 2025", "m4/procession.html", "1.4 million",
     "City officials' estimate."),
]:
    press(mid, "fiesta", name, value, "people (estimate)", "Cebu City", period, file, quote,
          "SunStar, citing the city police" if mid == "FIE-02" else "SunStar, citing the city disaster office" if "walk" in file else "Cebu Daily News, citing city officials", cls="estimate", limits=limits)
press("SIN-01", "sinulog", "Crowd estimate", 5200000, "people (estimate)", "Cebu City", "18 Jan 2026, as of 6:17 p.m.", "m7/sinulog-early.html",
      "approximately 5.2 million people under the Maximum Occupancy Limit", "SunStar, citing the city disaster office", cls="estimate",
      limits="Made with what the office called the Maximum Occupancy Limit. Not a count of different people.")
press("SIN-02", "sinulog", "Competing contingents", 37, "contingents", "Cebu City", "18 Jan 2026", "sinulog-37.html",
      "37 contingents", "Inquirer", cls="count", limits="Some reports say 40, which includes 3 guest performers.",
      verify="Organiser's published list reproduces 12 out-of-town + 8 province + 17 city = 37", elig="eligible")
press("SIN-03", "sinulog", "Waste generated (mayor's estimate)", "700-1000", "metric tons", "Cebu City", "Sinulog 2026",
      "sinulog-trash.html", "700 to 1,000 tons", "SunStar, citing Mayor Nestor Archival", cls="estimate",
      limits="Wide range; comparisons with earlier years conflict.")
press("FLD-01", "flood", "Rain at the Mactan gauge", 9, "mm", "Mactan (Lapu-Lapu City)", "30 Jul 2026, 1:30-3:00 pm",
      "flood-pagasa.html", "9 millimeters of rain at the Mactan rain gauge", "CDN, citing PAGASA-Mactan",
      cls="press-relayed official figure", elig="deferred: do not publish", limits="Outside Cebu City and a 90-minute window. The Freeman prints 22.2 mm as the gauge value.",
      verify="Second CDN article gives the same pair of figures")
press("FLD-02", "flood", "Radar rainfall estimate over Cebu City and Mandaue", 22.2, "mm", "Cebu City and Mandaue",
      "30 Jul 2026, 1:30-3:00 pm", "flood-pagasa.html", "22.2 mm", "CDN, citing PAGASA-Mactan", cls="modeled (radar estimate)",
      elig="deferred: do not publish", limits="Area average; local totals can be much higher or lower.")
press("FLD-03", "flood", "Flooded areas reported (minimum)", 16, "areas", "Cebu City", "30 Jul 2026", "flood-jul.html",
      "16 areas", "Manila Times", cls="press count", elig="deferred: do not publish", limits="Not an official tally; 'areas' are not barangays.")


# M2 editorial additions
press("PWR-01", "power", "Visayas grid yellow alerts", 93, "alerts", "Visayas grid (not only Cebu City)", "1 Jan-3 Sep 2026",
      "pw-count.html", "93 yellow alerts and 30 red alerts", "PowerPhilippines, citing NGCP data",
      limits="Alerts, not blackouts. A Tribune figure (94 and 40 to 14 Sep) does not name its source and is not used.")
press("PWR-02", "power", "Visayas grid red alerts", 30, "alerts", "Visayas grid (not only Cebu City)", "1 Jan-3 Sep 2026",
      "pw-count.html", "93 yellow alerts and 30 red alerts", "PowerPhilippines, citing NGCP data",
      limits="A red alert does not mean a given barangay lost power.")
press("PWR-03", "power", "Areas on the rotational brownout schedule in one afternoon", 187, "areas", "Metro Cebu and nearby towns",
      "17 Aug 2026", "pw-187.html", "187 areas", "CDN, from the Visayan Electric schedule",
      cls="press-relayed utility schedule", limits="Scheduled areas across several cities; not a count of Cebu City barangays or households.")
press("PWR-04", "power", "Longer outages after a large load cut", 2, "hours (about)", "Visayan Electric franchise",
      "5 Sep 2026", "pw-sep.html", "two and a half hours", "Cebu Daily News, citing Visayan Electric",
      cls="utility statement", limits="Some schedules, up to two and a half hours; the usual rotation had been about one hour.")
press("WAT-01", "water", "Minimum monthly residential water charge (half-inch meter) after April step", 259.16, "PHP",
      "MCWD service area", "from 1 Apr 2026", "water-rate.html", "P259.16", "The Freeman, citing MCWD",
      limits="Up from PHP 235.60. Applies to the water district, which is wider than the city.", elig="eligible")
press("WAT-00", "water", "Minimum monthly residential water charge (half-inch meter) before April step", 235.60, "PHP",
      "MCWD service area", "until 31 Mar 2026", "water-rate.html", "235.60", "The Freeman, citing MCWD",
      limits="Applies to the water district, which is wider than the city.", elig="eligible")
press("PWR-05", "power", "Usual length of a rotational brownout", 1, "hour (about)", "Visayan Electric franchise",
      "2026, before early September", "pw-sep.html", "one-hour rotational brownouts", "Cebu Daily News, citing Visayan Electric",
      cls="utility statement", limits="Longer when the grid operator requires a larger cut.")
press("TRN-03", "transport", "Bus rapid transit stations open at partial launch", 3, "stations", "Cebu City", "from 13 Mar 2026",
      "cbrt.html", "three stations", "BusinessWorld, citing the Department of Transportation",
      limits="Fuente, Cebu Normal University and Cebu South Bus Terminal. No ridership data found.")
press("WAT-02", "water", "Pipeline leak halting the Tisa filter plant", "12 Oct 2026", "date", "Parts of Cebu City",
      "12 Oct 2026", "water-leak.html", "zero output", "The Freeman, citing an MCWD statement",
      cls="utility statement", limits="Duration and households affected not established.")
press("SPT-01", "pastimes", "Registered runners, Cebu Marathon", 11529, "registrations", "Cebu City start",
      "11 Jan 2026", "marathon.html", "11,529 runners", "CDN, citing organiser Cebu Executive Runners Club",
      cls="organiser count", limits="Registrations announced before the race, not finishers or residents. 2025: 12,275.", elig="eligible")
press("SPT-02", "pastimes", "Players entered in the first Cebu City Pickleball Open", 760, "players", "SM Seaside, Cebu City",
      "from 20 Nov 2026", "pb-cityopen.html", "380 pairs, or 760", "CDN, on a Cebu City Sports Commission tournament",
      cls="organiser count", limits="One tournament; entrants need not live in the city. Says nothing about growth.", elig="eligible")
press("TRN-01", "transport", "Traditional jeepney minimum fare", 14, "PHP", "National fare order", "from 28 Sep 2026",
      "fares.html", "increasing to P14 from P13", "The Freeman, citing LTFRB", elig="eligible")
press("TRN-00", "transport", "Traditional jeepney minimum fare before the increase", 13, "PHP", "National fare order",
      "until 27 Sep 2026", "fares.html", "increasing to P14 from P13", "The Freeman, citing LTFRB", elig="eligible")
press("TRN-02", "transport", "BRT dedicated lane in the restructured project target", 2.38, "km", "Cebu City",
      "reported May 2026", "brt-mb.html", "only 2.38 km", "Manila Bulletin, citing World Bank restructuring",
      limits="A project target. Ridership data since the 13 March partial opening was not found.")
press("GAR-01", "binaliw", "Distance to the replacement landfill in Aloguinsan", 61, "km", "Cebu City to Aloguinsan",
      "reported Feb 2026", "gb-61km.html", "61 kilomet", "SunStar", cls="press report",
      limits="Hauling there began after a Consolacion landfill refused city trucks on 20 Feb over an unsigned payment agreement. Distance as printed.")
press("GAR-02", "binaliw", "Cost per ton of hauling and disposal", 3904, "PHP per ton", "Cebu City", "reported 1 Dec 2026",
      "gb-dec.html", "P3,904", "The Freeman, citing the city's Department of Public Services head",
      limits="Used in a budget computation; not an audited cost.")

for n, (dist, count, quote) in enumerate((("21K", 5428, "5,428 runners"), ("42K", 3732, "3,732 signed up"),
                                          ("10K", 1816, "1,816 participants"), ("5K", 553, "553 entries")), 1):
    press(f"SPT-01-{n}", "pastimes", f"Registered runners, {dist}", count, "registrations", "Cebu City start", "11 Jan 2026",
          "marathon.html", quote, "CDN, citing organiser Cebu Executive Runners Club", cls="organiser count",
          limits="Registrations, not finishers.", elig="eligible")
press("WAT-03", "water", "Forecast possible daily supply deficit, February-May 2027", 43000, "cubic metres per day",
      "MCWD service area", "forecast for Feb-May 2027", "water-2027.html", "43,000 cubic meters", "Tribune, citing MCWD",
      cls="forecast", limits="A warning of a potential drought, not a measurement. Water district is wider than the city.")

# M5: the story rebuild
press("WAT-04", "water", "Length of the 11 November water interruption", 17, "hours", "Parts of Cebu City and northern Cebu",
      "11 Nov 2026", "m5/water-17h.html", "17-hour water service interruption experienced in parts of Cebu City", "Cebu Daily News, citing MCWD",
      cls="utility statement", limits="Scheduled maintenance at a bulk supplier's plant in Carmen, announced two days before. No list of barangays or households was found.", elig="eligible")
press("PWR-06", "power", "Most days of rotational brownouts projected for Cebu in 2027", 80, "days (at most)", "Cebu (wider than the city)",
      "projection for 2027", "m5/power-2027.html", "possible 80 days of rotational brownouts next year", "Manila Times, citing a Cebu provincial planning official",
      cls="forecast", limits="A maximum projected if supply does not improve, presented at a governors' meeting. Not a Cebu City figure and not a schedule.")
press("HAZ-04", "haze", "Air Quality Index at which the Emergency class begins", 301, "AQI", "National classification", "as reported 21 Sep 2026",
      "m4/haze-peak.html", "five points shy of the 301 mark", "SunStar", cls="press report", limits="The 296 peak was one hourly reading at 1 a.m. on 20 September.")
press("FIE-05", "fiesta", "Start of the Walk with Jesus", "4:20 a.m.", "time (about)", "Fuente Osmena Circle to the Basilica, Cebu City", "8 Jan 2026",
      "m4/walk-cdn.html", "began at around 4:20 a.m.", "Cebu Daily News", cls="press report",
      limits="The crowd estimate for this walk used the Jacobs method (area times density), according to the city disaster council's head.")
press("BIN-07", "binaliw", "Time of the collapse", "shortly before 5 p.m.", "time", "Barangay Binaliw, Cebu City", "8 Jan 2026",
      "binaliw-30days.html", "shortly before 5 p.m. that day", "Cebu Daily News", cls="press report", limits="Another report says around 5 p.m.")
press("GAR-03", "binaliw", "Bid openings for the city's waste disposal that drew no bidder", 3, "bid openings", "Cebu City", "2 Jul, 21 Jul and 10 Sep 2026",
      "m5/waste-reject.html", "drew no participating bidders", "SunStar", cls="press report",
      limits="A fourth, on 5 May, had one bidder, which was disqualified. No later opening was found by 23 December.")
press("WRK-01", "cost-of-living", "City Hall four-day work week, trial run", "6-17 Apr 2026", "dates", "Cebu City Hall offices", "April 2026",
      "wk-city.html", "The pilot run is set from April 6 to April 17, 2026", "The Freeman", cls="press-relayed official figure",
      limits="Meant to cut electricity use after a national directive amid rising global fuel prices. Essential services were exempt. The result was not found.", elig="eligible")
press("MIS-01", "fiesta", "People at the first dawn Mass of the season, Cebu Metropolitan Cathedral", "hundreds", "people (reporter's description)", "Cebu City",
      "16 Dec 2026, from about 4 a.m.", "m5/misa-1.html", "hundreds of Catholic faithful convened as early as 4 a.m. on December 16", "Cebu Daily News",
      cls="press report", limits="One church, described by a reporter; not a crowd estimate and not comparable with January's.")
press("FIE-06", "fiesta", "Opening of the next Fiesta Senor", "7 Jan 2027", "date", "Cebu City", "scheduled", "m5/sinulog-2027.html",
      "January 7, Thursday", "Cebu Daily News", cls="press report", limits="Announced schedule; it can change.")
# M6: on paper, on the street
WBS = "World Bank, Cebu Bus Rapid Transit project (P119343)"
press("BRT-01", "transport", "Average daily riders on the bus lanes, as reported at closing", 3570, "passengers per day", "Cebu South Bus Terminal to the Capitol",
      "Sep 2026", "m6/brt-isr.pdf", "average daily passenger ridership of 3,570 per day", WBS + ", status report, 30 Sep 2026", level="A", cls="official report",
      limits="Interim service by existing buses that run beyond the 2.38 km of finished lanes.", elig="eligible")
press("BRT-02", "transport", "Daily rider target before the 2026 revision", 87000, "passengers per day", "Project corridor", "target until 2026",
      "m6/brt-restructuring.pdf", "Current: 87,000 Proposed: 3,600", WBS + ", restructuring paper", level="A", cls="official report",
      limits="Set for a longer route that included work packages since removed.", elig="eligible")
press("BRT-03", "transport", "Daily rider target after the 2026 revision", 3600, "passengers per day", "Cebu South Bus Terminal to the Capitol", "target for Sep 2026",
      "m6/brt-restructuring.pdf", "Current: 87,000 Proposed: 3,600", WBS + ", restructuring paper", level="A", cls="official report",
      limits="Lowered because two of three work packages and the traffic technology were removed. The later report marks the result 'Achieved'.", elig="eligible")
press("BRT-04", "transport", "Morning-peak trip, bus terminal to the Capitol, before", 13, "minutes", "Cebu South Bus Terminal to the Capitol", "Feb 2020",
      "m6/brt-isr.pdf", "13.00 Feb/2020 100.00 Apr/2026 5 Sep/2026", WBS + ", status report, 30 Sep 2026", level="A", cls="official report",
      limits="Average for public transport users. How it was measured is not described in the report.")
press("BRT-05", "transport", "Morning-peak trip, bus terminal to the Capitol, on the new lanes", 5, "minutes", "Cebu South Bus Terminal to the Capitol", "Sep 2026",
      "m6/brt-isr.pdf", "13.00 Feb/2020 100.00 Apr/2026 5 Sep/2026", WBS + ", status report, 30 Sep 2026", level="A", cls="official report",
      limits="Average for public transport users. How it was measured is not described in the report.")
press("GAR-04", "binaliw", "Share of the city's waste that needs final disposal", 14.5, "percent (about)", "Cebu City", "reported 27 Nov 2026",
      "m6/waste-share.html", "Only about 14.5 percent of the waste, he said, ultimately requires final disposal", "The Freeman, citing Councilor Mikel Rama on the city's waste study",
      limits="A councilor's reading of the city's waste analysis and characterization study; we did not find the study itself. The rest could be composted, recycled or diverted, not that it is.")
press("GAR-05", "binaliw", "Share that is biodegradable or recyclable", 71, "percent (more than)", "Cebu City", "reported 27 Nov 2026",
      "m6/waste-share.html", "more than 71 percent of Cebu City's waste is biodegradable or recyclable", "The Freeman, citing Councilor Mikel Rama on the city's waste study",
      limits="As for GAR-04. A further 13.7 percent was given as plastics that can be diverted.")
press("GAR-06", "binaliw", "Waste collected sorted from public schools", 36123.61, "kilograms", "41 public schools, Cebu City", "6 Jul to 17 Dec 2026",
      "m6/school-waste.html", "36,123.61 kilograms of segregated waste from 41 public elementary and high schools", "SunStar, citing City Hall data", elig="eligible")
press("GAR-07", "binaliw", "Garbage the city makes in a day, low estimate", 600, "tons per day", "Cebu City", "reported 21 Dec 2026",
      "m6/school-waste.html", "an estimated 600 to 700 tons of garbage daily", "SunStar", cls="estimate", limits="Reported as 600 to 700 tons; other reports in 2026 said 500.")
press("GAR-08", "binaliw", "City budget for garbage collection and disposal", 1.01, "billion PHP", "Cebu City", "2026, after December's addition",
      "m6/waste-cost.html", "reaching P1.01 billion", "SunStar", limits="An allocation, not audited spending. About P500 million a year before the collapse.", elig="eligible")
press("GAR-09", "binaliw", "Garbage kept out of landfills by the city's Eco Station", 30, "tons per day (around)", "South Road Properties, Cebu City", "reported Dec 2026",
      "m6/waste-cost.html", "currently diverts around 30 tons of garbage daily", "SunStar, citing the city")
press("RAI-01", "flood", "Rain recorded from 1 to 3 p.m., 30 July", 22.2, "millimetres (about)", "Cebu City and Mandaue", "30 Jul 2026",
      "m6/flood-why.html", "about 22.2 millimeters of rain in Cebu City and Mandaue between 1 p.m. and 3 p.m.", "SunStar, citing rain gauges",
      limits="Gauges measure one spot. We found no reading from the hills above Guadalupe and Tisa, where it may have rained harder.")
press("RAI-02", "flood", "Areas of the city under water, 30 July", 16, "areas (at least)", "Cebu City", "30 Jul 2026",
      "m6/flood-mt.html", "at least 16 areas in Cebu City", "Manila Times", cls="press report", limits="From early reports, not an official tally.")
press("RAI-03", "flood", "Flood-control projects in the city", 104, "projects", "Cebu City", "reported 3 Aug 2026",
      "m6/flood-projects.html", "104 flood-control projects, of which roughly 70 percent have been completed", "SunStar, citing the mayor",
      limits="Another SunStar report gives the same count for Cebu, not the city alone.")
press("RAI-04", "flood", "Share of those projects completed", 70, "percent (roughly)", "Cebu City", "reported 3 Aug 2026",
      "m6/flood-projects.html", "104 flood-control projects, of which roughly 70 percent have been completed", "SunStar, citing the mayor",
      limits="A finished project may protect a riverbank rather than drain a street.")
press("HOM-01", "housing", "Families waiting for the unfinished Lorega building", 170, "families (at least)", "Barangay Lorega-San Miguel, Cebu City", "reported 2026",
      "m6/lorega.html", "leaving at least 170 urban poor families waiting", "SunStar, citing the Commission on Audit")
press("HOM-02", "housing", "Spent on the Lorega building", 108.46, "million PHP", "Barangay Lorega-San Miguel, Cebu City", "to the end of 2025",
      "m6/lorega.html", "P108.46 million", "SunStar, citing the Commission on Audit",
      limits="Auditors said it could be disallowed. We found no ruling on who is responsible.", elig="eligible")
press("HOM-03", "housing", "First deadline of the Lorega building", "30 Aug 2021", "date", "Barangay Lorega-San Miguel, Cebu City", "contract of Oct 2020",
      "m6/lorega.html", "original deadline of Aug. 30, 2021", "SunStar, citing the Commission on Audit", elig="eligible")
press("HOM-04", "housing", "Families the proposed Pit-os housing could take, low estimate", 300, "families", "Barangay Pit-os, Cebu City", "proposed Dec 2026",
      "m6/pitos.html", "could accommodate around 300 to 400 families", "SunStar, citing the mayor", cls="forecast", limits="A plan for land the mayor signed for on 10 December. No building has started.")
press("WAG-01", "cost-of-living", "Daily minimum wage, Class A areas", 582, "PHP per day", "Expanded Metro Cebu", "from 14 Oct 2026",
      "m6/wage.html", "\u20b1582 per day in Class A areas (Expanded Metro Cebu)", "National Wages and Productivity Commission", level="A", cls="official wage order",
      limits="The private-sector minimum, not what a typical worker earns.", elig="eligible")
press("WAG-02", "cost-of-living", "Increase in the daily minimum wage", 42, "PHP per day", "Expanded Metro Cebu", "from 14 Oct 2026",
      "m6/wage.html", "\u20b142 daily increase", "National Wages and Productivity Commission", level="A", cls="official wage order", elig="eligible")
press("JEE-01", "transport", "Drop in public transport running", 40, "percent (about)", "Cebu (wider than the city)", "early Apr 2026",
      "m6/jeepneys.html", "contracted by about 40 percent", "The Freeman, citing transport leaders", cls="organiser estimate",
      limits="Transport leaders' estimate, not a count. One federation's own figures, from 800-900 units to about 600, make a quarter to a third.")
press("JEE-02", "transport", "What many modern jeepney drivers struggled to take home", 200, "PHP per day", "Cebu (wider than the city)", "early Apr 2026",
      "m6/jeepneys.html", "Now, many struggle to earn even ?200", "The Freeman, citing a cooperatives' federation", cls="organiser estimate",
      limits="Said by the federation's president. Modern jeepney drivers only. Before the fuel shock it was around 1,000 to 1,500.")
press("JEE-03", "transport", "Wait for a minibus reported by one commuter", "1 to 2", "hours", "Barangay Guba, Cebu City", "late Mar 2026",
      "m6/commuters.html", "endures a waiting time of one to two hours", "Rappler", cls="press report", limits="One person's experience.")
press("SKA-01", "pastimes", "Size of the skatepark designed for the South Road Properties", 4000, "square metres", "South Road Properties, Cebu City", "Sep 2018",
      "m6/skate-2018.html", "4,000-square-meter skate park", "The Freeman", cls="press report", elig="eligible")
press("SKA-02", "pastimes", "Office stance on turning the old Sinulog grandstand into pickleball courts", "no objection", "", "South Road Properties, Cebu City", "Aug 2026",
      "m6/skate-2026.html", "\u201cNo Objection\u201d letter in favor of City di Mare", "The Freeman", cls="press report",
      limits="Permits and plans were still required, and a councilor sent it back for details. No decision was found by 23 December.")
press("PRI-01", "pastimes", "Registered marchers, Cebu Grand Pride Parade", 20088, "marchers", "Capitol to Plaza Independencia, Cebu City", "27 Jun 2026",
      "m6/pride.html", "a total of 20,088 registered marchers", "The Freeman, citing the Cebu Pride Movement", cls="organiser count",
      limits="Registrations. Marchers came from the province as well as the city.", elig="eligible")
press("PRI-02", "pastimes", "Barangays that joined the parade", 69, "barangays", "Cebu City", "27 Jun 2026",
      "m6/pride.html", "69 of Cebu City\u2019s 81 barangays joined this year", "The Freeman, citing the Cebu Pride Movement", cls="organiser count",
      limits="The report says 81 barangays; the city has 80. No list was published, so we cannot say which joined.")
press("PLA-01", "pastimes", "Gold medals, regional school games", 146, "gold medals", "Cebu City delegation", "Mar 2026",
      "m6/cviraa.html", "146 gold, 105 silver, and 100 bronze medals", "SunStar, citing the Department of Education", elig="eligible")
press("PLA-02", "pastimes", "Older residents at the first Senior Citizens Fun Walk", 1000, "people (at least)", "Cebu City Sports Center", "21 Aug 2026",
      "m6/seniors.html", "AT LEAST 1,000 senior citizens gathered", "SunStar", cls="press report")
press("PLA-03", "pastimes", "Usual length of the ECYY community run", "5 to 10", "kilometres", "Streets of Cebu City", "reported Jun 2026",
      "m6/run-ecyy.html", "Kasagaran nga moabot og 5 hangtod sa 10 kilometros", "SunStar Superbalita", cls="press release", limits="From a press release. No count of runners was given.")
press("PLA-04", "pastimes", "Public hearing on a pickleball court behind the parish church", "18 Dec 2026", "date", "Barangay Mabolo, Cebu City", "18 Dec 2026",
      "m6/pickle-church.html", "gipahigayon ang public hearing niadtong Disyembre 18, 2026", "Bombo Radyo Cebu", cls="press report", limits="The hearing was held. No decision had been reported by 21 December.")
press("PLN-00", "city", "Big projects the mayor announced for the year", 19, "projects", "Cebu City", "printed 8 Jan 2026",
      "m6/plans.html", "unveiling 19", "The Freeman", cls="press report", limits="Announced at a briefing on 7 January. We follow eight that a resident could check.", elig="eligible")
add(id="POP-CC", story="city", name="Population of Cebu City", value=int(hist.population_2024.sum()), unit="people", geography="Cebu City",
    reference_period="2024 census", published_or_updated="see source register", collected="2026-12-22", source="PSA 2024 Census of Population",
    url="https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/1A/PO_2024/0071A6DTPH6.px", evidence_level="A", data_class="official measurement",
    method="Sum of 80 barangays", limitations="Residents in mid-2024, not 2026.", verification="Matches the published city total", eligibility="eligible")
extent = full.total_bounds
add(id="GEO-LEN", story="city", name="Cebu City, north to south", value=round(float(extent[3] - extent[1]) / 1000), unit="km (about)", geography="Cebu City",
    reference_period="boundary version", published_or_updated="see source register", collected="2026-12-22", source="NAMRIA and PSA boundaries, via UN OCHA",
    url="https://data.humdata.org/dataset/cod-ab-phl", evidence_level="A", data_class="derived by us", method="Height of the city boundary in UTM zone 51N",
    limitations="A straight line, while the 61 km haul is a road distance as reported.", verification="Computed from the 80 barangay shapes", eligibility="eligible")

greens = series("Cebu City", "all", "01.1.7", YEAR, "yoy_percent")
add(id="COL-VEG-APR", story="cost-of-living", name=f"Vegetables, root crops and pulses: price change at the {FULL[MONTHS.index(greens.idxmax())]} peak",
    value=round(float(greens.max()), 1), unit="percent", geography="Cebu City", reference_period=f"{greens.idxmax()} {YEAR} vs {greens.idxmax()} {BASE}",
    published_or_updated=f"table dated {CPI_TABLE_DATE}", collected=day(meta), source="PSA OpenSTAT", url=PSA + "CPI/2018NEW/0012M4ACP23.px",
    evidence_level="A", data_class="official measurement", method="As published", limitations="Index change, not a shelf price.",
    verification="Index rebuild; SunStar reports the same figure from the PSA release", eligibility="eligible")

diesel = series("Cebu City", "all", "07.2.2.1", YEAR, "yoy_percent")
aprd, peak = round(float(diesel.max()), 1), MONTHS.index(diesel.idxmax())
add(id="COL-DSL-APR", story="cost-of-living", name=f"Diesel price change at the {FULL[peak]} peak", value=aprd, unit="percent",
    geography="Cebu City", reference_period=f"{MONTHS[peak]} {YEAR} vs {MONTHS[peak]} {BASE}", published_or_updated=f"table dated {CPI_TABLE_DATE}",
    collected=day(meta), source="PSA OpenSTAT", url=PSA + "CPI/2018NEW/0012M4ACP23.px", evidence_level="A",
    data_class="official measurement", method="As published", limitations="Index change, not a pump price.",
    verification="Index rebuild", eligibility="eligible")

# ---------------------------------------------------------------- barangays named in dated 2026 reports
by_name = dict(zip(hist["name"], hist.psgc))
EVENTS = [
    ("brownout-0817", "2026-08-17", "Listed on a rotational brownout schedule", "pw-187.html",
     "Visayan Electric schedule, via CDN. Schedules say 'portions of'.",
     ["Banilad", "Talamban", "Camputhaw", "Lahug", "Luz", "Basak Pardo", "Basak San Nicolas", "Bulacao", "Inayawan",
      "Mambaling", "San Roque", "Mabolo", "Capitol Site", "Guadalupe", "Kalunasan", "Adlaon", "Agsungot", "Bacayan", "Guba",
      "Punta Princesa", "Busay", "Malubog", "Sirao", "Taptap"], {"Quiot Pardo": "Quiot"}),
    ("brownout-0513", "2026-05-13", "Named in the first rotational brownouts of the year that we found", "pw-may14.html",
     "Visayan Electric advisories, via The Freeman. They say 'portions of'.",
     ["Ermita", "Lorega", "Mabolo", "San Roque", "T. Padilla", "Tejero", "Tinago", "Camputhaw", "Kasambagan", "Lahug", "Luz",
      "Carreta", "Kalubihan", "Labangon", "Punta Princesa", "San Antonio", "San Jose", "Tisa"],
     {"Hippodromo": "Hipodromo", "Sambag I": "Sambag 1", "Central": "Sto. Ni\u00f1o"}),
    ("brownout-0528", "2026-05-28", "Listed for a possible rotational brownout", "m8/trib28.html",
     "Visayan Electric advisory, via the Daily Tribune. It says 'portions of' and 'may'.",
     ["Punta Princesa", "San Roque", "Bulacao", "Basak Pardo", "Basak San Nicolas", "Buhisan", "Ermita", "Mambaling",
      "Pahina Central", "Tisa", "Sawang Calero", "Inayawan", "Cogon Pardo"],
     {"Quiot Pardo": "Quiot", "Pardo": "Poblacion Pardo", "Kinasang-an Pardo": "Kinasang-an Pardo", "Duljo": "Duljo Fatima",
      "Suba Pob.": "Suba", "San Nicolas Central": "San Nicolas Proper"}),
    ("brownout-0529", "2026-05-29", "Listed for a possible rotational brownout", "pw-may.html",
     "Visayan Electric advisory, via CDN. It says 'portions of' and 'could'.",
     ["Calamba", "Kalubihan", "Labangon", "Punta Princesa", "San Jose", "Tisa", "Basak San Nicolas", "Basak Pardo", "Bulacao",
      "Inayawan", "Mambaling"], {"Sambag I": "Sambag 1", "Kinasang-an Pardo": "Kinasang-an"}),
    ("water-1012", "2026-10-12", "Named as losing water after a pipeline leak", "water-leak.html",
     "MCWD statement, via The Freeman.",
     ["Tisa", "Punta Princesa", "Labangon", "Mambaling", "Guadalupe", "Calamba", "Capitol Site", "Ermita"],
     {"Sambag I": "Sambag 1", "Sambag II": "Sambag 1 and 2"}),
]
# Every barangay name, and every other spelling we have met, that appears in one of these reports is either on the day's list above or
# explained here. So a name cannot be missed in silence.
SPELLINGS = {"Hippodromo": ["Hipodromo"], "Sambag I": ["Sambag 1"], "Sambag II": ["Sambag 2"], "Central": ["Sto. Ni\u00f1o", "Santo Ni\u00f1o"],
             "Camputhaw": ["Kamputhaw"], "Pardo": ["Poblacion Pardo"], "Duljo": ["Duljo Fatima", "Duljo-Fatima"], "Suba Pob.": ["Suba"],
             "San Nicolas Central": ["San Nicolas Proper"], "Quiot Pardo": ["Quiot"], "Kinasang-an Pardo": ["Kinasang-an"], "Lorega": ["Lorega San Miguel"],
             "Budla-an": ["Budlaan"], "Pit-os": ["Pitos"], "Cogon Pardo": ["Cogon"], "Pari-an": ["Parian"], "Day-as": ["Dayas"]}
NOT_OURS = {
    "brownout-0513": {"Banilad": "Cebu City and Mandaue each have one", "Binaliw": "listed under Danao City"},
    "brownout-0817": {"Duljo": "a headline beside the article, not the schedule", "Central": "Central Poblacion, Naga City", "Pardo": "part of Basak Pardo"},
    "brownout-0528": {"Central": "part of Pahina Central"},
    "brownout-0529": {"Duljo": "a headline beside the article, not the schedule", "Pardo": "part of Basak Pardo", "San Roque": "listed under Talisay City"},
    "water-1012": {"Buhisan": "the dam, not the barangay"},
}


def named_in(text):
    """Barangays whose name, in any known spelling, stands in a text."""
    says = lambda w: re.search(r"(?<![\w-])" + re.escape(w) + r"(?![\w-])", text)
    return {n for n in by_name if any(says(w) for w in [n, *SPELLINGS.get(n, [])])}


mentions = {}
for key, date, label, file, source, names, aliases in EVENTS:
    text = page_text(file)
    for official, wording in [(n, n) for n in names] + list(aliases.items()):
        check(f"{key} names {official}", official in by_name and wording in text, wording)
        mentions.setdefault(by_name[official], []).append(key)
    missed = named_in(text) - set(names) - set(aliases) - set(NOT_OURS.get(key, {}))
    check(f"{key} misses no barangay it names", not missed, ", ".join(sorted(missed)) or "every name listed or explained")
dj = page_text("dengue-jul-b.html")
counts = {"Guadalupe": 80, "Basak San Nicolas": 64, "Lahug": 57, "Labangon": 53, "Tisa": 48, "Mambaling": 44,
          "Kalunasan": 40, "Punta Princesa": 37, "Pasil": 36}
rates = {"San Nicolas Central": 4.99, "Pasil": 4.07, "Sawang Calero": 3.46, "Ermita": 3.23, "Sirao": 2.60,
         "Carreta": 2.42, "Kamagayan": 2.37, "San Antonio": 2.31, "Sambag II": 2.18}
dengue = {}
for n, v in counts.items():
    check(f"dengue count {n}", f"{n} ({v})" in dj)
    dengue.setdefault(by_name[n], {})["cases"] = v
for n, v in rates.items():
    check(f"dengue rate {n}", f"{n} ({v:.2f})" in dj)
    dengue.setdefault(by_name[n], {})["cases_per_1000"] = v
(PUB / "barangay_mentions.json").write_text(json.dumps({
    "read_me": "Barangays named in specific dated reports. Not being listed does not mean a barangay was unaffected. "
               "Do not count, rank or colour barangays by number of mentions.",
    "events": [{"id": k, "date": d, "label": l, "source": src, "url": fetched[f.rsplit(".", 1)[0]]["url"]}
               for k, d, l, f, src, _, _ in EVENTS],
    "by_psgc": mentions,
    "dengue_1jan_18jul_top_lists": {"source": "City Health Department, via SunStar", "url": fetched["dengue-jul-b"]["url"],
                                    "note": "Only barangays in the published top lists; counts and rates are separate lists.",
                                    "by_psgc": dengue},
    "not_matched": ["'Basak' alone (two barangays share the name)", "'Banilad' on 13 May (Cebu City and Mandaue each have one)", "streets and sitios"]}, ensure_ascii=False, indent=1), encoding="utf-8")

# ---------------------------------------------------------------- waiting: dated moments and definitions
def cite(file, quote):
    check(f"waiting wording {file} {quote[:30]}", quote in page_text(file), quote[:60])
    return fetched[file.rsplit(".", 1)[0]]["url"]


(PUB / "waiting.json").write_text(json.dumps({
    "brownouts": [
        {"date": "2026-05-13", "headline": "About an hour at a time", "detail": "Rotational cuts in parts of Cebu.",
         "source": "SunStar", "url": cite("pw-sunstar.html", "approximately one hour")},
        {"date": "2026-08-17", "headline": "187 areas in one afternoon", "detail": "On the schedule for Metro Cebu and nearby towns.",
         "source": "CDN, from the Visayan Electric schedule", "url": cite("pw-187.html", "187 areas")},
        {"date": "2026-09-05", "headline": "Up to two and a half hours", "detail": "Some cuts were extended as the shortage grew.",
         "source": "CDN, citing Visayan Electric", "url": cite("pw-sep.html", "two and a half hours")},
    ],
    "alerts": {
        "yellow": "The grid's spare power is below what it keeps to cover a sudden failure.",
        "red": "There is not enough power to meet demand and keep the grid stable.",
        "source": "Manila Bulletin, quoting the grid operator (NGCP)",
        "url": cite("pw-mb.html", "operating reserves fall below contingency requirements"),
    },
    "stations": {"names": ["Fuente", "Cebu Normal University", "Cebu South Bus Terminal"],
                 "url": cite("cbrt.html", "Fuente, Cebu Normal University")},
}, ensure_ascii=False, indent=1), encoding="utf-8")

# ---------------------------------------------------------------- January's plans, and what reports said by December
# state: moving = something reported done or running; waiting = reported unfinished or not begun; unknown = we found no report either way
PLANS = [
    ("trash", "Sort the trash", "Separate the city's waste and turn it into fertilizer.", "segregation of waste and its conversion into fertilizer", "moving",
     "An Eco Station keeps around 30 of the city's 600 to 700 tons a day out of landfills.", "SunStar, December", "m6/waste-cost.html", "currently diverts around 30 tons of garbage daily"),
    ("hospital", "Finish the city hospital", "Complete the Cebu City Medical Center by the end of the year.", "the Cebu City Medical Center is targeted for completion", "waiting",
     "Rooms are in place on three upper floors. In late November work was still going on, with no date for moving patients.", "SunStar, 24 November", "m6/hospital-floors.html", "Siasar gave no date for the patient transfer"),
    ("housing", "Build three housing blocks", "At least three medium-rise buildings for families who need homes.", "at least three medium-rise buildings for socialized housing", "waiting",
     "The mayor signed for land in Pit-os on 10 December. We found no report of a building started.", "SunStar, 12 December", "m6/pitos.html", "signed the documents on Dec. 10"),
    ("lights", "Solar streetlights", "Replace ordinary streetlights with solar lamps.", "replacing conventional streetlights with solar-powered lamps", "moving",
     "Work began in June on 350 lights along one avenue, due by December. We found no report that it finished.", "The Freeman, 25 June", "m6/solar-lights.html", "the installation of 350 solar street lights"),
    ("water", "Lose less water", "Cut the water that leaks or is stolen by a quarter.", "cut non-revenue water by twenty-five percent", "moving",
     "The water district said 30% was being lost in June and aimed for 27% by the end of the year. No final figure yet.", "The Freeman, 22 June", "m6/mcwd-leaks.html", "from 30.24 percent to 27 percent by the end of this year"),
    ("wires", "Bury the wires", "Start putting lines underground along half of the Sinulog route.", "undergrounding of power and telecom lines along half of the Sinulog route", "waiting",
     "In June the city revived a program to clear and bundle loose wires. We found no report of burying along the route.", "The Freeman, 10 June", "m6/wires.html", "Spaghetti Wire Eradication and Wire Bundling Program"),
    ("park", "A public park by the sea", "Set up a public park at the South Road Properties.", "a public park at the South Road Properties", "unknown",
     "We found no report that one was opened or begun.", "", "", ""),
    ("rain", "Catch the rain", "Rainwater tanks at barangay gyms, against flooding.", "rainwater catchment systems in barangay gymnasiums", "unknown",
     "We found no report of how many were installed.", "", "", ""),
]
(PUB / "plans.json").write_text(json.dumps({
    "url": fetched["m6/plans"]["url"], "source": "The Freeman, 8 January 2026",
    "plans": [{"id": i, "title": t, "promise": pr, "state": st, "now": now, "source": src, "url": cite(f, q) if f else ""}
              for i, t, pr, printed, st, now, src, f, q in PLANS if cite("m6/plans.html", printed)],
    "bus": {"rating_url": cite("m6/brt-isr.pdf", "Unsatisfactory \uf06cModerately Satisfactory")},
    "cancelled_url": cite("m6/brt-restructuring.pdf", "US$59.9 million of IBRD loan and the full amount of US$25 million CTF loan"),
    "flood": {"ring_url": cite("m6/flood-freeman.html", "reportedly rose as high as a basketball ring"),
              "extent_url": cite("m6/flood-projects.html", "maybe they did, but only to a small extent")},
    "easement_url": cite("m6/relocation.html", "if we remove them, what will we give them?"),
    "skate": {"promise_url": cite("m6/skate-promise.html", "local officials in Cebu City promised to build a skatepark"),
              "again_url": cite("m6/skate-2023.html", "new administration that has promised a skate park")},
    "free_runs_url": cite("m6/run-ecyy.html", "libre nga mga group run"),
}, ensure_ascii=False, indent=1), encoding="utf-8")


# ---------------------------------------------------------------- timeline
TIMELINE = [
    ("2026-01-08", "The city we lost people in", "Binaliw landfill collapses", "binaliw-dromic.pdf", "08 January 2026"),
    ("2026-01-11", "Things we did", "Cebu Marathon: 11,529 registered", "marathon.html", "11,529 runners"),
    ("2026-01-18", "Things we did", "Sinulog", "sinulog.html", "January 18"),
    ("2026-03-13", "Getting around", "Bus rapid transit starts partial operations", "cbrt.html", "March 13"),
    ("2026-04-06", "Getting around", "City Hall begins a four-day week trial to save energy", "wk-city.html", "April 6 to April 17"),
    ("2026-05-06", "Things we did", "ASEAN Summit: three non-working days", "asean-holiday.html", "May 6 to 8"),
    ("2026-05-13", "Waiting", "Rotational brownouts", "pw-sunstar.html", "May 13, 2026"),
    ("2026-08-17", "Waiting", "Brownout schedule covers 187 areas of Metro Cebu", "pw-187.html", "187 areas"),
    ("2026-09-28", "Prices", "Jeepney minimum fare rises to P14", "fares.html", "September 28"),
    ("2026-10-12", "Waiting", "Pipeline leak cuts water to parts of the city", "water-leak.html", "zero output"),
    ("2026-11-20", "Things we did", "First Cebu City Pickleball Open", "pb-cityopen.html", "November 20"),
]
rows = []
for date, chapter, title, file, quote in TIMELINE:
    check(f"timeline {date}", quote in page_text(file), quote)
    rows.append({"date": date, "thread": chapter, "title": title, "url": fetched[file.rsplit(".", 1)[0]]["url"]})
(PUB / "timeline.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")

# ---------------------------------------------------------------- the street under the January walk
# Osmena Boulevard from Fuente Osmena to the Basilica, the reported end points. Both carriageways are averaged into one line.
roads = json.loads((RAW / "osm/roads.json").read_text("utf-8"))["elements"]
street = [(p["lat"], p["lon"]) for e in roads if e.get("tags", {}).get("name") == "Osme\u00f1a Boulevard" for p in e["geometry"]
          if 10.2942 <= p["lat"] <= 10.3093]
bins = {}
for lat, lon in street:
    bins.setdefault(round(lat * 1000), []).append((lon, lat))
line = [[round(sum(p[0] for p in b) / len(b), 5), round(sum(p[1] for p in b) / len(b), 5)] for _, b in sorted(bins.items(), reverse=True)]
check("walk line runs Fuente to Basilica", len(line) > 8 and line[0][1] > 10.308 and line[-1][1] < 10.2955 and line[-1][0] > 123.9, f"{len(line)} points")
(PUB / "places.json").write_text(json.dumps({
    "walk_line": {"from": "Fuente Osme\u00f1a", "to": "Basilica Minore del Santo Ni\u00f1o", "lon_lat": line,
                  "note": "Osme\u00f1a Boulevard between the two reported end points. A guide line, not a survey of the route walked.",
                  "url": cite("m4/walk-cdn.html", "walking from Fuente Osme\u00f1a Circle to the Basilica Minore del Sto. Ni\u00f1o")},
    "credit": "Street line: OpenStreetMap contributors (ODbL)"}, ensure_ascii=False, indent=1), encoding="utf-8")

# ---------------------------------------------------------------- the streets on the cover
# A drawing, not a measurement: the mapped streets of the city, main ones and small ones apart, and the main ones around it, thinned to about 15 metres.
# Each is a run of whole numbers: ten-thousandths of a degree from the corner below, the first point and then steps from it.
CORNER = (123.74, 10.25)
MAIN = {"motorway", "trunk", "primary", "secondary", "tertiary"}
SMALL = {"residential", "unclassified", "living_street"}
def thin(pts, by=1.3):
    if len(pts) < 3:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    far = math.hypot(x1 - x0, y1 - y0)
    off = [abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / far if far else math.hypot(x - x0, y - y0) for x, y in pts]
    i = max(range(len(pts)), key=off.__getitem__)
    return [pts[0], pts[-1]] if off[i] <= by else thin(pts[:i + 1], by)[:-1] + thin(pts[i:], by)
streets = {"main": [], "small": [], "around": []}
city = shapely.union_all(gpd.read_file(PUB / "barangays.geojson").geometry.buffer(0))
shapely.prepare(city)
for e in roads:
    kind = e.get("tags", {}).get("highway", "").replace("_link", "")
    if kind not in MAIN | SMALL:
        continue
    pts = thin([((p["lon"] - CORNER[0]) * 1e4, (p["lat"] - CORNER[1]) * 1e4) for p in e["geometry"]])
    pts = [(round(x), round(y)) for x, y in pts]
    pts = [p for i, p in enumerate(pts) if not i or p != pts[i - 1]]
    if len(pts) > 1:
        mid = e["geometry"][len(e["geometry"]) // 2]
        where = ("main" if kind in MAIN else "small") if city.contains(shapely.Point(mid["lon"], mid["lat"])) else "around" if kind in MAIN else None
        if where: streets[where].append([*pts[0], *(v for a, b in zip(pts, pts[1:]) for v in (b[0] - a[0], b[1] - a[1]))])
check("streets for the cover", len(streets["main"]) > 500 and len(streets["small"]) > 2000 and len(streets["around"]) > 300, f"{len(streets['main'])} main, {len(streets['small'])} small, {len(streets['around'])} around the city")
(PUB / "streets.json").write_text(json.dumps({"corner": CORNER, "unit": 1e-4, **streets, "credit": "Streets: OpenStreetMap contributors (ODbL), 22 December 2026"}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

B = [("BRGY-POP", "Barangay population", "people", "2015, 2020, 2024", "S01/S03/S04", "official measurement", "A", "eligible"),
     ("BRGY-CHG", "Population change", "percent", "2015-2024", "S01/S04", "derived by us", "A", "eligible with caveat"),
     ("BRGY-HH", "Households and average household size", "count, persons", "2024", "S01", "official measurement", "A", "eligible"),
     ("BRGY-AGE", "Age shares 0-14, 15-64, 65+", "percent", "2015, 2020", "S04/S05", "official measurement", "A", "eligible"),
     ("BRGY-DEN", "Land area and density", "km2, people per km2", "2024 population", "S01/S06", "derived estimate", "A", "eligible with caveat"),
     ("BRGY-HAZ", "Share of land in modeled hazard zones", "percent of area", "model", "S07", "modeled", "A", "eligible with caveat")]
for mid, name, unit, period, src, cls, level, elig in B:
    add(id=mid, story="barangay-profile", name=name, value="80 values in data/publication/barangay_profiles.json", unit=unit,
        geography="80 barangays of Cebu City", reference_period=period, published_or_updated="see source register",
        collected="2026-12-15 to 2026-12-23", source=f"DATA_SOURCE_REGISTER {src}", url="docs/research/DATA_SOURCE_REGISTER.md",
        evidence_level=level, data_class=cls, method="scripts/build_publication.py",
        limitations={"BRGY-DEN": "Area is computed from simplified boundaries; very small barangays give extreme densities.",
                     "BRGY-HAZ": "Modeled exposure, not damage. ODbL licence applies.",
                     "BRGY-CHG": "Cogon Ramos series is anomalous (3,339 / 2,693 / 9,902)."}.get(mid, "Not a 2026 value."),
        verification="80 of 80 identifiers matched; city totals reconciled", eligibility=elig)

# ---------------------------------------------------------------- the ten chapters of Cebu Wrapped 2026
SUNS = "SunStar"
for row in [
    ("SIN-04", "sinulog", "Contingents, a year earlier", 43, "contingents", "Cebu City", "Jan 2025", "m7/sinulog-early.html", "featured 43 contingents", SUNS, "press report", "Reported as contingents; the 2026 count is competing contingents, with three guests on top."),
    ("SIN-05", "sinulog", "End of the festival", "before 8 p.m.", "time", "Cebu City", "18 Jan 2026", "m7/sinulog-early.html", "concluded before 8 p.m.", SUNS, "press report", "SunStar called it the first time in the festival's history. Officials said the early end was planned."),
    ("SIN-06", "sinulog", "End of the festival, a year earlier", "around 11 p.m.", "time", "Cebu City", "Jan 2025", "m7/sinulog-early.html", "ended around 11 p.m", SUNS, "press report", ""),
    ("SIN-07", "sinulog", "Start of the Grand Parade", "9 a.m.", "time", "Cebu City", "18 Jan 2026", "m7/sinulog-early.html", "Sinulog Grand Parade at 9 a.m.", SUNS, "press report", "In 2025 the street dancing began around 2 p.m., the same report says."),
    ("BIN-08", "binaliw", "When the city hopes to use Binaliw again", "early 2027", "date (hoped for)", "Cebu City", "reported 5 Dec 2026", "m7/binaliw-2027.html", "Hopefully next year", "The Freeman, citing the Department of Public Services", "projection", "A hope, not a schedule. It depends on money the city owes the operator."),
    ("STR-01", "transport", "Disruption claimed by the organisers of the second strike", "60 to 70", "percent", "Cebu City", "27 Mar 2026, 7:30 a.m.", "m7/strike-2.html", "60 to 70 percent disruption", SUNS + ", citing Piston Cebu", "organiser estimate", "The organisers' own assessment. The city transport office disputed it."),
    ("STR-02", "transport", "What the city transport office reported for the same morning", "no significant changes", "in vehicle volume at key intersections", "Cebu City", "27 Mar 2026, 6 to 9 a.m.", "m7/strike-2.html", "seen significant changes in the volume of PUVs in key intersections", SUNS + ", citing the Cebu City Transportation Office", "press-relayed official figure", "A statement about key intersections at peak hours, not every route."),
    ("STR-03", "transport", "First of the two March strikes", "19 Mar 2026", "date", "Cebu City", "19 Mar 2026", "m7/strike-1.html", "staged a strike on Thursday", "The Manila Times", "press report", ""),
    ("STR-04", "transport", "State of national energy emergency", "24 Mar 2026", "date", "Philippines", "24 Mar 2026", "m7/emergency.html", "declared on Tuesday, March 24", "Rappler, citing Executive Order No. 110", "press report", "A national declaration, not a Cebu City one."),
    ("JEE-04", "transport", "What modern jeepney drivers could take home before", "1000 to 1500", "PHP per day (around)", "Cebu (wider than the city)", "before the fuel spike", "m6/jeepneys.html", "1,000 to", "The Freeman, citing a cooperatives' federation", "organiser estimate", "Said by the federation's president. After expenses."),
    ("ARN-01", "arena", "Crowd at the opening of the volleyball conference", 19106, "people", "SM Seaside Cebu Arena, Cebu City", "10 Oct 2026", "m7/arena-record.html", "19,106 fans", "Tiebreaker Times", "press report", "An attendance record for the venue at the time."),
    ("ARN-02", "arena", "Concert cancelled over the arena ceiling", "12 Nov 2026", "date", "SM Seaside Cebu Arena, Cebu City", "12 Nov 2026", "m7/arena-lany.html", "safety concerns canceled", SUNS, "press report", "LANY. The promoter said tickets would be refunded."),
    ("ARN-03", "arena", "Ceiling panels inspected and cleared", 127, "panels", "SM Seaside Cebu Arena, Cebu City", "18 to 21 Nov 2026", "m7/arena-panels.html", "covered only visible conditions in accessible areas", SUNS, "press report", "The certificate covered only visible conditions in accessible areas. Structural strength, long-term safety and concealed areas were outside its scope."),
    ("ARN-04", "arena", "Opening of the arena", "11 Jul 2026", "date", "South Road Properties, Cebu City", "11 Jul 2026", "m6/arena.html", "officially opened on July 11, 2026", "Wikipedia, citing press reports", "reference page", "BINI's concert was the first event."),
    ("HAZ-05", "haze", "Source of the very unhealthy air on 7 October", "local", "emissions", "Metro Cebu", "7 Oct 2026", "m7/haze-local.html", "driven entirely by local factors", SUNS + ", citing EMB 7", "press-relayed official figure", "The bureau named vehicle emissions, industry and other area sources."),
    ("PWR-07", "power", "Rotational brownouts became daily", "24 Aug 2026", "date (since)", "Cebu (wider than the city)", "reported early Sep 2026", "m8/insider.html", "rotational brownouts have become a daily occurrence in Cebu", "InsiderPH", "press report", "A reporter's description; no day-by-day record was published. We found no report of when it ended."),
    ("PWR-08", "power", "Barangays that lost power when a Leyte-Cebu line tripped", 46, "barangays (at least)", "Mandaue, Consolacion and Liloan, not Cebu City", "19 May 2026, 1:05 p.m.", "m8/line-trip.html", "at least 46 barangays", SUNS + ", citing Visayan Electric", "press-relayed official figure", "A transmission fault, not a shortage and not planned work."),
    ("PWR-09", "power", "How long that outage lasted", 28, "minutes (about)", "Mandaue, Consolacion and Liloan, not Cebu City", "19 May 2026", "m8/line-trip.html", "about 28 minutes", SUNS + ", citing Visayan Electric", "press-relayed official figure", ""),
    ("PWR-10", "power", "Brownouts on the day Visayan Electric had to cut about 130 megawatts", 2, "hours (around), in some areas", "Visayan Electric franchise (wider than the city)", "3 Sep 2026", "pw-sep08.html", "brownouts lasting around two hours in some areas", "The Manila Times, citing Visayan Electric", "press-relayed official figure", "Some areas, not all. The areas were not listed."),
    ("PWR-11", "power", "Longest brownout Visayan Electric announced", 2.5, "hours (up to)", "Visayan Electric franchise (wider than the city)", "3 Sep 2026", "m8/insider.html", "could last up to 2.5 hours", "InsiderPH, citing Visayan Electric", "press-relayed official figure", "A warning, not a measured length."),
    ("PWR-12", "power", "Traffic signals dark during power outages", "Colon, Osme\u00f1a, P. del Rosario", "streets", "Cebu City", "Aug 2026", "m8/fr-aug12.html", "traffic signals went dark", "The Freeman", "press report", "Reported on 12 August as 'the other day'."),
    ("PWR-13", "power", "In-person classes suspended on the day of longer brownouts", "3 Sep 2026", "date", "Cebu", "3 Sep 2026", "m8/insider.html", "coincided with the suspension of in-person classes", "InsiderPH", "press report", "Classes were suspended because of haze, not because of the brownouts."),
    ("CRT-01", "pickleball", "Courts listed in Cebu City", 155, "courts listed (at least)", "Cebu City", "listing updated 23 Nov 2026", "m7/courts-list.html", "Cebu City has at least 155 pickleball courts at 69 venues", "Pickleballer.ph directory", "directory listing", "A directory, not a census. We placed 68 of the 69 venues in the city; 49 of them state a court count and 19 do not. Another directory lists 67 venues and 114 courts."),
    ("CRT-04", "pickleball", "Bookings completed at one Cebu club", 2300, "bookings (more than)", "The Courts of Cebu, Cebu City", "April to mid-June 2026", "m7/pickle-boom.html", "more than 2,300 completed bookings since April", "The Freeman", "press report", "One club, from its booking software."),
    ("CRT-05", "pickleball", "Resolution asking for inspections of courts in warehouses", "15 Sep 2026", "date taken up", "Cebu City", "Sep 2026", "m7/pickle-warehouse.html", "Tuesday, 15 September 2026", "Pickleball News Asia", "press report", "We found no report of what the inspections found, or whether they took place."),
    ("CRT-06", "pickleball", "Public courts proposed at the South Road Properties", "under study", "", "Cebu City", "Jun 2026", "m7/pickle-srp.html", "studying a proposal to develop publicly accessible pickleball courts", "Sports Pilipinas, citing CDN Digital", "press report", "The resolution did not authorise construction or funding."),
    ("CRT-07", "pickleball", "One player's first two paddles", 3000, "PHP (around)", "Cebu", "reported Apr 2026", "m6/pickle-cost.html", "for two paddles", SUNS, "press report", "One person's spending."),
    ("CRT-08", "pickleball", "The paddle the same player bought within a month", 16000, "PHP", "Cebu", "reported Apr 2026", "m6/pickle-cost.html", "a paddle worth P16,000", SUNS, "press report", "One person's spending."),
    ("TOP-04", "schools", "Cebu graduates in the national top 10, September teachers' exam", 205, "people", "Schools across Cebu", "Sep 2026", "m7/top-lept.html", "205 topnotchers", "Bombo Radyo Cebu, citing PRC results", "press report", "Ties make these lists long: hundreds of names shared the top ten places nationwide."),
    ("OTH-01", "other", "Awards for Bato\u2019ng Bunga at Sine Kabataan", 3, "awards", "Set in Toledo City and Pinamungajan, Cebu Province", "2026", "m7/film.html", "receiving Best Short Film, Best Director, and Best Cinematography", "Film Development Council of the Philippines", "press report", ""),
    ("OTH-02", "other", "Artists, exhibitors and speakers at TOPS ArtFest", 300, "people (more than)", "Busay, Cebu City", "22 to 25 Oct 2026", "m7/artfest.html", "more than 300 artists", "FilipinoArt.ph", "organiser count", ""),
    ("OTH-03", "other", "Cebu entries in the 2027 Michelin Guide", 23, "restaurants", "Cebu (wider than the city)", "announced Oct 2026", "m7/michelin.html", "16 MICHELIN Selected restaurants and seven Bib Gourmand", SUNS, "press report", "16 Selected and 7 Bib Gourmand by SunStar's count; another outlet counted 20."),
    ("OTH-04", "other", "Consecutive CESAFI high school basketball titles", 6, "titles", "Cebu Coliseum, Cebu City", "19 Dec 2026", "m7/six-peat.html", "sixth consecutive championship", "The Freeman", "press report", "Sacred Heart School-Ateneo de Cebu."),
    ("OTH-05", "other", "Final score, first EASL Future Champions tournament", "61-52", "Cebu City against Macau", "Hong Kong", "25 Jul 2026", "m7/youth-title.html", "61-52", "The Freeman", "press report", "A youth team. We do not name the players."),
    ("OTH-06", "other", "Asian Beach Games to be held in Cebu", 2028, "year", "Cebu (wider than the city)", "signed Apr 2026", "m7/beach-games.html", "7th Asian Beach Games", SUNS, "press report", "Hosting rights, not an event of 2026."),
    ("OTH-07", "other", "Shortened class hours because of heat", "confirmed", "", "Cebu City", "Nov 2026", "m7/heat-classes.html", "already shortened class hours", "The Freeman, citing the schools division", "press report", "Several schools; no count was given."),
    ("OTH-08", "other", "Irrigation systems working", 8, "of 42", "Upland barangays, Cebu City", "Sep 2026", "m7/irrigation.html", "Only eight of Cebu City", "The Freeman, citing the City Agriculturist", "press-relayed official figure", ""),
    ("OTH-09", "other", "New playground at Plaza Independencia", "opened", "", "Cebu City", "Aug 2026", "m7/playground.html", "formally opened the long-awaited new playground", "The Freeman", "press report", ""),
    ("OTH-10", "other", "Older residents who could join the city's yearly aid", 6291, "people (about)", "Cebu City", "Dec 2026", "m7/seniors-aid.html", "about 6,291 senior citizens", "The Freeman", "press-relayed official figure", "They could become eligible for ₱12,000 a year under a new ordinance."),
    ("OTH-11", "other", "Place of a University of San Jose-Recoletos graduate in the 2025 Bar", 6, "place, nationwide", "Cebu City", "results of 7 Jan 2026", "m7/bar.html", "ranked sixth nationwide", SUNS, "press report", "A Supreme Court exam, not a PRC one, so it is not in the board-exam count."),
]:
    mid, story, name, value, unit, geo, period, file, quote, source, cls, limits = row
    press(mid, story, name, value, unit, geo, period, file, quote, source, cls=cls, limits=limits)

# ---- planned interruptions, counted from the utility's own weekly notices by scripts/parse_planned_outages.py
planned = [r for r in csv.DictReader((ROOT / "data/research/processed/visayan_electric_planned_2026.csv").open(encoding="utf-8"))
           if r["cebu_city"] == "yes" and r["cancelled"] == "no"]
eight = sum(float(r["hours"]) >= 8 for r in planned)
check("planned interruptions", len(planned) > 400 and eight > len(planned) / 2 and all(r["hours"] for r in planned), f"{len(planned)} notices, {eight} of 8 hours or more")
add(id="PWR-14", story="power", name="Planned interruptions announced for places in Cebu City", value=len(planned), unit="notices (at least)", geography="Cebu City",
    reference_period="4 Jan-23 Dec 2026", published_or_updated="weekly", collected="2026-12-23", source="Visayan Electric weekly service interruption notices",
    url="https://www.visayanelectric.com/newsroom-blog/categories/service-advisory", evidence_level="A", data_class="derived by us",
    method="One per job, place and time in 50 weekly notices; repeats and jobs marked cancelled left out (scripts/parse_planned_outages.py)",
    limitations="What was announced, not what happened. No notice was found for 13 to 19 September. A few streets at a time, not whole barangays. More than half were set for eight hours or longer.",
    verification=f"{eight} of {len(planned)} set for 8 hours or more", eligibility="eligible with caveat")

# ---- what a hundred pesos bought: PSA average retail prices, City of Cebu
RETAIL_URL = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2M/2018NEW/0042M4ARN{}.px"
RETAIL_DATE = "2026-12-04"
retail = {}
for f in sorted((RAW / "psa-retail-prices").glob("c*.csv")):
    for r in csv.DictReader(f.open(encoding="utf-8-sig")):
        retail[r["Commodity"]] = (f.stem[1:], r)
ITEMS = [  # id, PSA name, plain name, what the reader is picking
    ("rice", "RICE, REGULAR-MILLED, 1 KG", "Regular-milled rice", True), ("papaya", "FRESH FRUIT, PAPAYA, NATIVE, MEDIUM, 1 KG", "Native papaya", True),
    ("saba", "FRESH FRUIT, BANANA, SABA, MEDIUM, 1 KG", "Saba bananas", True), ("cabbage", "CABBAGE, 1 KG", "Cabbage", True),
    ("tomato", "TOMATO, 1 KG", "Tomatoes", True), ("bangus", "FRESH FISH, MILKFISH, BANGUS, MEDIUM, 1 KG", "Bangus", True),
    ("chicken", "FRESH CHICKEN, FULLY DRESSED, BROILER, 1 KG", "Whole chicken", True), ("kasim", "FRESH PORK, KASIM, 1 KG", "Pork kasim", True),
    ("beef", None, "Beef, pure meat", False), ("wellrice", "RICE, WELL-MILLED, 1 KG", "Well-milled rice", False),
    ("porkbones", "FRESH PORK, MEAT WITH BONES, 1 KG", "Pork with bones", False), ("special", "RICE, SPECIAL, 1 KG", "Special rice", False),
    ("lakatan", "FRESH FRUIT, BANANA, LAKATAN, MEDIUM, 1 KG", "Lakatan bananas", False)]
beef = [k for k in retail if "BEEF" in k and "PURE MEAT" in k and "CARABEEF" not in k]
items = []
for iid, psa, name, pick in ITEMS:
    psa = psa or next(k for k in beef if retail[k][1][f"{BASE} January"] not in ("..", "."))
    table, r = retail[psa]
    a, b = ([float(r[f"{y} {FULL[i]}"]) for i in range(LAST + 1)] for y in (BASE, YEAR))
    before, now = sum(a) / len(a), sum(b) / len(b)
    items.append({"id": iid, "name": name, "psa_name": psa, "pick": pick, "before": round(before, 2), "now": round(now, 2),
                  "change_pct": round(100 * (now / before - 1), 1), "grams_before": round(100000 / before), "grams_now": round(100000 / now)})
    add(id=f"RET-{iid.upper()}", story="prices", name=f"{name}: average retail price per kilo", value=f"{before:.2f} to {now:.2f}", unit="PHP per kg",
        geography="City of Cebu", reference_period=SPAN, published_or_updated=f"table dated {RETAIL_DATE}", collected="2026-12-23",
        source="PSA OpenSTAT, retail prices of agricultural commodities", url=RETAIL_URL.format(table), evidence_level="A",
        data_class="official measurement (our average)", method=f"Mean of {len(a)} monthly prices in each year. Portion for ₱100 is 100 divided by that mean",
        limitations="An average for the city, not the price at one stall. PSA name: " + psa.title() + ".", verification=f"{len(a)} of {len(a)} months present in both years",
        eligibility="eligible")
check("retail months", all(i["before"] > 0 and i["now"] > 0 for i in items), f"{len(items)} items, {LAST + 1} months in both years")

rates = {m: float(v) for m, v in re.findall(r"(\w+) 2026 ₱(\d+\.\d\d)", page_text("m7/rate-table.html"))}
rates["December"] = 15.41
check("rates", rates["March"] == 12.36 and rates["November"] == 15.69, f"{len(rates)} months of the Visayan Electric rate")
press("ELC-01", "power", "Residential electricity rate, March", rates["March"], "PHP per kWh", "Visayan Electric franchise (wider than the city)", "Mar 2026",
      "m7/rate-table.html", "₱12.36", "GoSolar PH table of Visayan Electric's rate cards", cls="compiled from utility rates", limits="A monthly rate that includes all charges.")
press("ELC-02", "power", "Residential electricity rate, November", 15.69, "PHP per kWh", "Visayan Electric franchise (wider than the city)", "Nov 2026",
      "m7/rate-dec.html", "P15.69 in November", "SunStar, citing Visayan Electric", limits="A monthly rate that includes all charges.")
press("ELC-03", "power", "Residential electricity rate, December", 15.41, "PHP per kWh", "Visayan Electric franchise (wider than the city)", "Dec 2026",
      "m7/rate-dec.html", "P15.41 in December", "SunStar, citing Visayan Electric", limits="A monthly rate that includes all charges.")
(PUB / "prices_100.json").write_text(json.dumps({"base": BASE, "year": YEAR, "first_month": FULL[0], "last_month": FULL[LAST], "months": LAST + 1,
    "table_date": RETAIL_DATE, "items": items, "example_kwh": 200,
    "rates": [{"month": m, "php_per_kwh": rates[m]} for m in FULL if m in rates]}, ensure_ascii=False, indent=1), encoding="utf-8")

# ---- board exams: national first places credited to Cebu schools, and the wider count
CC, MD, PV = "Cebu City", "Mandaue City", "Cebu Province"
FIRST = [  # month, exam, name, school, place, rating, tied, page, wording
    ("Feb", "Master plumber", "Ed Ryan Ruales", "CIT University", CC, 87.80, False, "top-plumb-feb", "Ed Ryan Magaipo Ruales"),
    ("Mar", "Teachers, elementary", "Lynn Heart Luad", "Cebu Technological University, Main", CC, 95.00, True, "top-ctu-march", "Lynn Heart Masamayor Luad (Main)"),
    ("Mar", "Teachers, elementary", "Jhade Vine Icot", "Cebu Technological University, Danao", PV, 95.00, True, "top-ctu-march", "Jhade Vine Icot (Danao)"),
    ("Mar", "Teachers, elementary", "Marc Andre Saberon", "Cebu Technological University, Danao", PV, 95.00, True, "top-ctu-march", "Marc Andre Cuizon Saberon (Danao)"),
    ("Mar", "Civil engineer", "Rico Elao", "Cebu Technological University, Dumanjug", PV, 94.10, True, "top-civil-mar", "ranked first nationwide after obtaining a rating of 94.10"),
    ("Jun", "Occupational therapist", "Edsh Ryle Rosales", "Cebu Doctors\u2019 University", MD, 84.50, False, "top-ot", "Edsh Ryle S. Rosales"),
    ("Jul", "Master plumber", "Jim Rey Bacarisas", "CIT University", CC, 91.30, False, "top-plumb-jul", "Jim Rey Del Castillo Bacarisas"),
    ("Aug", "Mechanical engineer", "Junry Vistal", "University of Cebu, Main", CC, 92.20, False, "top-mech-story", "Junry Vistal of the University of Cebu"),
    ("Sep", "Civil engineer", "Jude Bernard Mi\u00f1oza", "CIT University", CC, None, False, "top-civil-sep", "ranked No. 1 nationwide"),
    ("Sep", "Electrical engineer", "Charles Anthony Santillan", "CIT University", CC, 94.25, True, "top-ree", "tied for first place nationwide"),
    ("Oct", "Electronics engineer", "Rohan Ardiente", "CIT University", CC, 95.80, False, "top-cit-ece", "Rohan Ardiente topped the October 2026"),
    ("Oct", "Pharmacist", "Melanie Anne Tabornal", "University of San Carlos", CC, 95.97, False, "top-usc-pharm", "95.97%"),
    ("Oct", "Naval architect", "King Jos Rydan Relatorres", "University of Cebu", "campus not named in the report", 85.30, False, "m9/top-naval", "King Jos Rydan Solon Relatorres of the University of Cebu was the top scorer"),
    ("Nov", "Dentist", "Glee Helani Timcang", "Southwestern University", CC, 90.23, False, "m9/top-dentist", "Glee Helani Timcang of SWU ranked first"),
    ("Nov", "Chemical engineer", "Timothy John Jala", "University of San Carlos", CC, 93.30, False, "top-usc-chem", "Timothy John Alcantara Jala also placed 1st"),
]
SCHOOLS = [  # school, place, people, pages, how counted
    ("Cebu Technological University", "Cebu City and campuses across the province", 124, ["top-ctu"], "111 teachers and 13 in six other exams, as itemised; the university's headline says 126"),
    ("Cebu Normal University", CC, 93, ["top-cnu", "top-nurse"], "88 teachers in September and 5 nurses; not split by campus"),
    ("University of Cebu", "Cebu City, Mandaue and Lapu-Lapu", 34, ["top-uc-lept", "top-uc-reale", "top-mech", "m9/top-naval"], "18 teachers, 9 customs brokers, 5 appraisers, 1 mechanical engineer, 1 naval architect; one of the appraisers also placed as a broker"),
    ("CIT University", CC, 17, ["top-cit", "top-cit-ece", "top-ree", "top-civil-sep", "top-plumb-feb", "top-plumb-jul"], "6 teachers and 11 others; one engineer placed in two exams and counts once"),
    ("University of San Carlos", CC, 7, ["top-usc-pharm", "top-usc-chem", "top-usc-arch"], "3 pharmacists, 2 architects, 1 chemical engineer, 1 nutritionist-dietitian"),
    ("Cebu Doctors\u2019 University", MD, 4, ["top-nurse", "top-ot"], "2 nurses, 2 occupational therapists"),
    ("Southwestern University", CC, 5, ["m9/top-dentist", "top-nurse"], "4 dentists in November and 1 nurse"),
    ("Cebu Eastern College", CC, 3, ["top-cec"], "3 teachers in March"),
    ("Other schools, one each", CC, 2, ["top-nurse", "top-upc"], "CCMC College of Nursing, UP Cebu"),
]
page_of = lambda p: p if "/" in p else f"m7/{p}"
link = lambda p: fetched[page_of(p)]["url"]
for r in FIRST:
    check(f"first place {r[2]} {r[1]}", r[8] in page_text(f"{page_of(r[7])}.html"), r[8][:50])
people = sum(s[2] for s in SCHOOLS)
check("people counted once", people == 289 and len({r[2] for r in FIRST}) == len(FIRST), f"{people} people, {len(FIRST)} first places")
(PUB / "topnotchers.json").write_text(json.dumps({
    "read_me": "National top-ten places in 2026 PRC licensure exams credited to Cebu schools. School, not hometown. A minimum: not every PRC list could be read.",
    "first": [{"month": m, "exam": e, "name": n, "school": s, "place": p, "rating": g, "tied": t, "url": link(pg)} for m, e, n, s, p, g, t, pg, _ in FIRST],
    "schools": [{"school": s, "place": p, "people": n, "how": h, "urls": [link(x) for x in pg]} for s, p, n, pg, h in SCHOOLS],
}, ensure_ascii=False, indent=1), encoding="utf-8")
fields = len({r[1].split(",")[0] for r in FIRST})
for mid, name, value, unit, how, limits in [
    ("TOP-01", "National first places in PRC board exams", len(FIRST), "first places (at least)", "Each one read in a school's or news report", "Five were shared with others. A minimum."),
    ("TOP-02", "Professions with a first placer", fields, "professions", "Distinct exams in the same list", "Teachers count once."),
    ("TOP-03", "People in a national top ten", people, "people (at least)", "Schools' and press counts added by school, each person once", "A minimum. Teachers' lists are long because of ties. Several smaller schools are not included."),
    ("TOP-05", "First places from Cebu City schools or campuses", sum(r[4] == CC for r in FIRST), "first places", "By the campus named in the report", "One more is from Mandaue, three from Danao and Dumanjug, and one from a University of Cebu campus the report does not name.")]:
    add(id=mid, story="schools", name=name, value=value, unit=unit, geography="Schools across Cebu" if mid != "TOP-05" else CC, reference_period="PRC exams, Jan-Nov 2026",
        published_or_updated="see each report", collected="2026-12-23", source="Our count from school and press reports, listed in topnotchers.json",
        url="https://www.ctu.edu.ph/2026/12/126-ctu-board-exam-topnotchers-receive-%E2%82%B111-44m-in-cash-incentives/" if mid == "TOP-03" else link("top-cit-ece"),
        evidence_level="B", data_class="derived by us", method=how, limitations=limits, verification="Wording found in every saved page", eligibility="eligible with caveat")

# ---- courts by place
rows_c = [r for r in csv.DictReader((P / "cebu_city_pickleball_venues.csv").open(encoding="utf-8")) if r["in_city"] == "yes"]
known = {r["name"]: r["psgc"] for r in hist[["name", "psgc"]].to_dict("records")}
spots = {}
for r in rows_c:
    s = spots.setdefault(r["placed_in"], {"place": r["placed_in"], "psgc": known.get(r["placed_in"], ""), "venues": 0, "courts": 0, "uncounted": 0})
    s["venues"] += 1
    s["courts"] += int(r["courts"] or 0)
    s["uncounted"] += not r["courts"]
stated = sum(1 for r in rows_c if r["courts"])
check("courts add up", sum(s["courts"] for s in spots.values()) == 155 and stated == 49 and len(rows_c) == 68, "155 courts, 49 venues with a count, 68 venues")
(PUB / "courts.json").write_text(json.dumps({"updated": "2026-11-23", "source": "Pickleballer.ph", "url": fetched["m7/courts-list"]["url"],
    "venues": len(rows_c), "with_count": stated, "courts": 155, "spots": sorted(spots.values(), key=lambda s: -s["courts"])}, ensure_ascii=False, indent=1), encoding="utf-8")
for mid, name, value, unit in [("CRT-02", "Listed venues that state how many courts they have", stated, "venues"), ("CRT-03", "Listed venues we could place in the city", len(rows_c), "venues")]:
    add(id=mid, story="pickleball", name=name, value=value, unit=unit, geography="Cebu City", reference_period="listing updated 23 Nov 2026", published_or_updated="2026-11-23",
        collected="2026-12-23", source="Pickleballer.ph directory, checked by us", url=fetched["m7/courts-list"]["url"], evidence_level="B", data_class="derived by us",
        method="Map pins checked against barangay boundaries; five were placed by their printed address instead", limitations="One listed venue plots outside the city and is left out. Two venues may be the same place.",
        verification="Counts add up to the directory's own 155", eligibility="eligible with caveat")


# ---- who said it: for a claim that is someone's, the speaker must stand near the words in the saved page and be named in our source line
SAID = [  # metric, page, words, speaker in the page, how our source line names them
    ("SIN-01", "m7/sinulog-early.html", "5.2 million people", "Disaster Risk Reduction and Management Office", "disaster office"),
    ("FIE-01", "m4/walk.html", "more or less 240,000", "CCDRRMO", "disaster office"),
    ("FIE-02", "m4/walk.html", "160,000", "CCPO", "police"),
    ("PRI-01", "m6/pride.html", "a total of 20,088 registered marchers", "Cebu Pride Movement", "Cebu Pride Movement"),
    ("JEE-02", "m6/jeepneys.html", "Now, many struggle to earn even", "Maghanoy", "federation"),
    ("STR-01", "m7/strike-2.html", "60 to 70 percent disruption", "Piston Cebu", "Piston Cebu"),
    ("STR-02", "m7/strike-2.html", "seen significant changes", "Jongoy", "Transportation Office"),
]
source_of = {m["id"]: m["source"] for m in M}
for mid, page, words, speaker, ours in SAID:
    text = page_text(page)
    at = text.find(words)
    check(f"said by {mid}", at >= 0 and speaker in text[max(0, at - 450):at + 450] and ours in source_of[mid], f"{speaker}; ours: {source_of[mid]}")
check("the first in Sinulog's history is SunStar's line", "officials" not in source_of["SIN-05"])

with (PUB / "metrics.csv").open("w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, COLS)
    w.writeheader()
    w.writerows(M)
check("metric ids unique", len({m["id"] for m in M}) == len(M), f"{len(M)} metrics")


(PUB / "lost.json").write_text(json.dumps({
    "after": [
        {"date": "2026-01-08", "text": "The landfill in Barangay Binaliw collapsed.",
         "source": "DSWD situation report", "url": cite("binaliw-dromic.pdf", "On 08 January 2026, a landfill landslide")},
        {"date": "2026-01-09", "text": "The environment department ordered operations to stop.",
         "source": "The Freeman", "url": cite("binaliw-denr.html", "Cease-and-Desist Order")},
        {"date": "2026-01-18", "text": "The last missing person was found.",
         "source": "GMA News", "url": cite("binaliw-closed.html", "last missing")},
        {"date": "2026-08-24", "text": "The order was fully lifted. City trash still could not go there.",
         "source": "SunStar", "url": cite("binaliw-lifted.html", "fully lifted")},
    ],
    "cause": {"source": "CDN, citing the Mines and Geosciences Bureau",
              "url": cite("binaliw-mgb.html", "may have caused")},
    "garbage": {"refused": "2026-02-20", "refused_url": cite("gb-61km.html", "unsigned payment agreement"),
                "december_url": cite("gb-dec.html", "costly hauling arrangements")},
    "dengue": {"total_url": cite("dengue-nov.html", "4,732 cases and 22 deaths"),
               "september_url": cite("dengue.html", "2,456"), "year_before_url": cite("dengue-2025.html", "1,516")},
}, indent=1), encoding="utf-8")


(PUB / "showed.json").write_text(json.dumps({
    "marathon": {"previous": 12275, "url": cite("marathon.html", "lower than last year\u2019s 12,275")},
}, indent=1), encoding="utf-8")


DENGUE_TOP = {"Guadalupe": 80, "Basak San Nicolas": 64, "Lahug": 57, "Labangon": 53, "Tisa": 48, "Mambaling": 44, "Kalunasan": 40,
              "Punta Princesa": 37, "Pasil": 36, "Camputhaw": 34, "Duljo": 34, "Quiot Pardo": 34, "Talamban": 34}
(PUB / "dengue_top.json").write_text(json.dumps({
    "from": "2026-01-01", "to": "2026-07-18", "source": "SunStar, citing the City Health Department",
    "url": cite("dengue-jul-b.html", "Guadalupe (80), Basak San Nicolas (64), Lahug (57), Labangon (53), Tisa (48), Mambaling (44), Kalunasan (40), Punta Princesa (37), Pasil (36)"),
    "cases": DENGUE_TOP,
}, indent=1), encoding="utf-8")


def cell(v):
    return str(v).replace("|", "/")


doc = ["# M1 validated metrics", "",
       "Generated by `scripts/build_publication.py` from `data/publication/metrics.csv`. Edit the script, not this file.", "",
       "Evidence: A = official dataset or publication; B = credible report naming its official source "
       "(or a named publisher's count, labelled as such in data class).", ""]
for story in ("city", "cost-of-living", "power", "water", "transport", "binaliw", "dengue", "displaced", "flood", "housing", "haze", "fiesta", "pastimes", "sinulog", "arena", "pickleball", "schools", "prices", "other", "barangay-profile"):
    doc += [f"## {story}", "", "| ID | Metric | Value | Unit | Geography | Period | Level | Class | Eligibility |", "|---|---|---|---|---|---|---|---|---|"]
    doc += ["| " + " | ".join(cell(m[c]) for c in ("id", "name", "value", "unit", "geography", "reference_period", "evidence_level", "data_class", "eligibility")) + " |"
            for m in M if m["story"] == story]
    doc += ["", "### Provenance", ""]
    groups = {}
    for m in (m for m in M if m["story"] == story):
        groups.setdefault(tuple(m[c] for c in ("source", "url", "published_or_updated", "collected", "method", "limitations", "verification")), []).append(m["id"])
    for (source, url, pub, got, method, limits, ver), group in groups.items():
        link = f"<{url}>" if url.startswith("http") else f"`{url}`"
        doc.append(f"- **{', '.join(group)}**: {source}. {link}. Published/updated: {pub}. Collected: {got}. "
                   f"Method: {method}. Limits: {limits or 'none noted'} Check: {ver}.")
    doc.append("")
(ROOT / "docs/research/M1_VALIDATED_METRICS.md").write_text("\n".join(doc), encoding="utf-8")

checks["outputs_sha256"] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(PUB.iterdir()) if p.name != "checks.json"}
(PUB / "checks.json").write_text(json.dumps(checks, indent=1), encoding="utf-8")
print(json.dumps(checks, indent=1))
print(len(M), "metrics")
# Hopes and forecasts go stale. This only prints, so the published files do not depend on the day they were built.
RECHECK = {"PWR-15": "2027-01-15", "BIN-08": "2027-01-15", "GAR-03": "2027-01-15", "PLA-04": "2027-01-15", "HOM-04": "2027-01-15", "ARN-03": "2027-01-15"}
for mid, by in RECHECK.items():
    if datetime.date.today().isoformat() >= by:
        print(f"RECHECK {mid}: last confirmed in December 2026 ({source_of[mid]})")
print(json.dumps(comparison))
