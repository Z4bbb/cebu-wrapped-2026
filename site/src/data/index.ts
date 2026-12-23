/** The only door to publication data. Components never carry their own numbers. */
import costJson from '../../../data/publication/cost_of_living.json';
import profilesJson from '../../../data/publication/barangay_profiles.json';
import mentionsJson from '../../../data/publication/barangay_mentions.json';
import dengueTopJson from '../../../data/publication/dengue_top.json';
import placesJson from '../../../data/publication/places.json';
import pricesJson from '../../../data/publication/prices_100.json';
import topJson from '../../../data/publication/topnotchers.json';
import courtsJson from '../../../data/publication/courts.json';
import metricsCsv from '../../../data/publication/metrics.csv?raw';
import { parseCsv } from './csv';

export interface Metric {
  id: string; story: string; name: string; value: string; unit: string; geography: string;
  reference_period: string; published_or_updated: string; collected: string; source: string; url: string;
  evidence_level: string; data_class: string; method: string; limitations: string; verification: string; eligibility: string;
}

const register = new Map((parseCsv(metricsCsv) as unknown as Metric[]).map((m) => [m.id, m]));

export function metric(id: string): Metric {
  const m = register.get(id);
  if (!m) throw new Error(`Unknown metric id: ${id}`);
  if (m.eligibility.startsWith('deferred')) throw new Error(`Metric ${id} is deferred and must not be shown`);
  return m;
}

export function num(id: string): number {
  const v = Number(metric(id).value);
  if (!Number.isFinite(v)) throw new Error(`Metric ${id} is not a number`);
  return v;
}

export type Cost = typeof costJson;
export const cost: Cost = costJson;
export const city = {
  population2024: profilesJson.city.population['2024'],
  barangays: profilesJson.barangays, populationByYear: profilesJson.city.population as Record<string, number>, age: profilesJson.city.age_share_pct['2020'] };
export const profiles = profilesJson.profiles;
export const dengueTop = dengueTopJson;
export const mentions = mentionsJson;
export const places = placesJson;
export const prices = pricesJson;
export const top = topJson;
export const courts = courtsJson;
