import { dengueTop, mentions, profiles } from './data';

export type Profile = (typeof profiles)[number];
export const find = (psgc: string) => profiles.find((p) => p.psgc === psgc);
export const fmt = (v: number) => v.toLocaleString('en-US');
export const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** What 2026 reports said about one barangay. Absence here never means absence on the ground. */
export function reports(p: Profile) {
  const named = ((mentions.by_psgc as Record<string, string[]>)[p.psgc] ?? []).map((id) => mentions.events.find((e) => e.id === id)!);
  const chips = named.map((e) => ({ key: e.id, when: day(e.date), text: e.id.startsWith('water') ? 'Named as losing water after a pipeline leak' : 'Listed, at least in part, on a brownout schedule', url: e.url }));
  const cases = (dengueTop.cases as Record<string, number>)[p.name];
  if (cases) chips.push({ key: 'dengue', when: `${day(dengueTop.from)} – ${day(dengueTop.to)}`, text: `${cases} dengue cases, among the higher counts reported`, url: dengueTop.url });
  return chips;
}
