"""M1: what drove Cebu City's 2026 price rise, rebuilt from PSA indices and weights.

Contribution of a group = (its weight / all-items weight) x (change in its index) / (previous all-items index).
Comparisons are January to the latest month of 2026 against the same months of 2025.
The script stops if the weighted groups do not rebuild PSA's published all-items index.
"""
import pathlib
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[1]
P = ROOT / "data/research/processed"
MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()

cpi = pd.read_csv(P / "cebu_city_cpi.csv", dtype={"year": str})
cpi["geography"] = cpi.geography.str.upper().map(lambda g: "Philippines" if "PHIL" in g else "Cebu City")
cpi["code"] = cpi.commodity.str.split(" - ").str[0]
w = pd.read_csv(P / "cebu_city_cpi_weights.csv")
w["code"] = w.commodity.str.split(" - ").str[0]
latest = [m for m in MONTHS if m in set(cpi[(cpi.year == "2026") & (cpi.measure == "index")].period)]
divisions = [f"{i:02d}" for i in range(1, 14)]
rows, checks = [], []

for geo in ("Cebu City", "Philippines"):
    for group in ("all", "bottom30"):
        sel = cpi[(cpi.geography == geo) & (cpi.household_group == group) & (cpi.measure == "index")
                  & cpi.period.isin(latest)]
        idx = sel.pivot_table(index=["code", "year", "period"], values="value").value
        weight = w[(w.geography == geo) & (w.household_group == group)].set_index("code").weight
        have = [d for d in divisions if d in weight.index]

        # check: weighted divisions against the published all-items index, every month
        worst = 0.0
        for year in ("2025", "2026"):
            for m in latest:
                rebuilt = sum(weight[d] * idx[d, year, m] for d in have) / weight[have].sum()
                worst = max(worst, abs(rebuilt - idx["0", year, m]))
        checks.append((geo, group, len(have), round(float(worst), 3)))
        assert worst < 0.3, (geo, group, worst)

        base = idx["0", "2025"].mean()
        headline = (idx["0", "2026"].mean() / base - 1) * 100
        labels = sel.drop_duplicates("code").set_index("code").commodity
        for code, weight_value in weight.items():
            if code == "0" or (code, "2025", latest[0]) not in idx.index or (code, "2026", latest[0]) not in idx.index:
                continue
            a, b = idx[code, "2025"].mean(), idx[code, "2026"].mean()
            share = weight_value / weight["0"]
            points = share * (b - a) / base * 100
            rows.append([geo, group, code, labels[code].split(" - ", 1)[1], code in divisions,
                         round(share * 100, 2), round((b / a - 1) * 100, 1), round(points, 2),
                         round(headline, 1)])

out = pd.DataFrame(rows, columns=["geography", "household_group", "code", "name", "is_division",
                                  "basket_share_pct", "change_pct", "contribution_points", "all_items_change_pct"])
out.to_csv(P / "cebu_city_cpi_contributions.csv", index=False)
print("months", latest[0], "to", latest[-1])
print("rebuild check (geography, group, divisions, worst index-point gap):", checks)
for geo in ("Cebu City", "Philippines"):
    for group in ("all", "bottom30"):
        d = out[(out.geography == geo) & (out.household_group == group) & out.is_division]
        print(f"\n{geo} {group}: headline {d.all_items_change_pct.iloc[0]}, sum of divisions {d.contribution_points.sum():.2f}")
        print(d.nlargest(6, "contribution_points")[["code", "name", "basket_share_pct", "change_pct", "contribution_points"]].to_string(index=False))

city = out[(out.geography == "Cebu City") & (out.household_group == "all")]
# four-part codes such as 01.1.7 or 07.2.2 do not overlap one another at the same depth
for depth in (3, 4):
    d = city[city.code.str.count(r"\.") == depth - 1]
    print(f"\nTop items at depth {depth}")
    print(d.nlargest(10, "contribution_points")[["code", "name", "basket_share_pct", "change_pct", "contribution_points"]].to_string(index=False))
    print("fell:", d.nsmallest(3, "contribution_points")[["code", "name", "change_pct"]].values.tolist())

# Sensitivity: how far does the headline depend on series judged doubtful (rent frozen, water jump, bottom-30 LPG weight)?
# Removing an item = subtract its contribution and spread its weight over everything else. Internal check, not for publication.
print("\nSensitivity of the all-items change")
sens = []
for geo, group, drop in (("Cebu City", "all", []), ("Cebu City", "all", ["04.4.1"]), ("Cebu City", "all", ["04.1"]),
                         ("Cebu City", "all", ["04.1", "04.4.1"]), ("Cebu City", "bottom30", []),
                         ("Cebu City", "bottom30", ["04.5.2"]), ("Cebu City", "bottom30", ["04.5.2", "04.4.1"])):
    d = out[(out.geography == geo) & (out.household_group == group)].set_index("code")
    points = d[d.is_division].contribution_points.sum() - d.loc[drop, "contribution_points"].sum()
    value = points / (1 - d.loc[drop, "basket_share_pct"].sum() / 100)
    sens.append([geo, group, "+".join(drop) or "none", round(float(value), 1)])
    print(sens[-1])
pd.DataFrame(sens, columns=["geography", "household_group", "items_removed", "change_pct"]).to_csv(
    P / "cebu_city_cpi_sensitivity.csv", index=False)
