/**
 * Everything the cost-of-living chapter says, derived from publication data.
 * Each sentence that interprets a number is guarded: if a refresh makes it untrue, the build fails
 * instead of publishing a stale claim.
 */
import type { Cost } from '../data';

const FULL: Record<string, string> = {
  Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June',
  Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December',
};

export interface Series { city: number[]; nation: number[] }
export interface Row { id: string; code: string; label: string; city: number; nation: number }

export function claim(ok: boolean, sentence: string): void {
  if (!ok) throw new Error(`The data no longer supports this copy: ${sentence}. Rewrite it in costModel.ts / CostOfLiving.tsx.`);
}

export function periodOf(cost: Cost) {
  const months = cost.months;
  const first = FULL[months[0]];
  const last = FULL[months[months.length - 1]];
  const partial = months.length < 12;
  return {
    months,
    partial,
    year: cost.year,
    baseYear: cost.base_year,
    last,
    label: partial ? `${first}–${last} ${cost.year}` : `${cost.year}`,
    short: partial ? `${months[0]}–${months[months.length - 1]} ${cost.year}` : `${cost.year}`,
    against: partial ? `the same months of ${cost.base_year}` : `${cost.base_year}`,
    fullMonth: (m: string) => FULL[m],
  };
}

export function buildCost(cost: Cost) {
  const period = periodOf(cost);
  const rows = (group: 'all' | 'bottom30'): Row[] =>
    cost.comparison
      .filter((c) => c.household_group === group)
      .map((c) => ({ id: c.id, code: c.code, label: c.label, city: c.cebu_city_pct, nation: c.philippines_pct }));
  const all = rows('all');
  const item = (list: Row[], code: string) => {
    const r = list.find((x) => x.code === code);
    if (!r) throw new Error(`No comparison row for ${code}`);
    return r;
  };
  const monthly = (code: string, group = 'all'): Series => {
    const pick = (geography: string) => {
      const s = cost.monthly_year_on_year.find((x) => x.geography === geography && x.code === code && x.household_group === group);
      if (!s) throw new Error(`No monthly series ${geography} ${code}`);
      const values = period.months.map((m) => (s.yoy_pct as Record<string, number>)[m]);
      if (values.some((v) => typeof v !== 'number')) throw new Error(`Monthly series ${geography} ${code} has gaps`);
      return values;
    };
    return { city: pick('Cebu City'), nation: pick('Philippines') };
  };

  const headline = item(all, '0');
  const food = item(all, '01');
  const veg = item(all, '01.1.7');
  const rice = item(all, '01.1.1.12');
  const fish = item(all, '01.1.3');
  const poorestFood = item(rows('bottom30'), '01');
  const contributions = cost.contributions_to_cebu_city_all_items_points;
  const foodPoints = contributions[0];

  claim(headline.city > headline.nation, 'Cebu City prices rose faster than the national figure');
  claim(food.city > food.nation, 'food rose faster in Cebu City than nationally');
  claim(veg.city > 5 * veg.nation, 'the vegetable group rose many times faster than nationally');
  claim([veg, fish, rice].every((r) => r.city > r.nation), 'vegetables, fish and rice all rose faster in Cebu City');
  claim(foodPoints.label.startsWith('Food') && contributions.every((c) => c.points <= foodPoints.points), 'food added the most');
  claim(monthly('0').city.every((v, i) => v > monthly('0').nation[i]), 'Cebu City was above the national rate in every month');
  claim(poorestFood.city > poorestFood.nation, 'the poorest households saw faster food price rises here');

  const all0 = monthly('0').city;
  const peak = Math.max(...all0);
  return {
    period, headline, food, veg, rice, fish, poorestFood, foodPoints, monthly,
    peak: { value: peak, months: period.months.filter((_, i) => all0[i] === peak).map(period.fullMonth) },
  };
}

export const pct = (v: number) => `${v.toFixed(1)}%`;
/** What an amount of 100 (or 1,000) became, for a basket average that rose by `change` percent. */
export const grown = (base: number, change: number) => Math.round(base * (1 + change / 100));
