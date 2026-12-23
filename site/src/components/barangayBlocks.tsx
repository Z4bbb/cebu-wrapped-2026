import type { CSSProperties } from 'react';
import { fmt, reports, type Profile } from '../barangay';
import { city } from '../data';

const bar = (w: number) => ({ '--w': w }) as CSSProperties;

export function Years({ population }: { population: Record<string, number> }) {
  const max = Math.max(...Object.values(population));
  return (
    <div className="pair">
      {Object.entries(population).map(([year, n]) => (
        <p key={year}><span>{year}</span><span className="pair-track"><i className="now" style={bar(n / max)} /></span><b>{fmt(n)}</b></p>
      ))}
    </div>
  );
}

type Ages = { age_0_14: number; age_15_64: number; age_65_plus: number };
const GROUPS = [['age_0_14', '0–14'], ['age_15_64', '15–64'], ['age_65_plus', '65+']] as const;

export function AgeBar({ label, share }: { label: string; share: Ages }) {
  return (
    <div className="ages">
      <p>{label}</p>
      <div role="img" aria-label={`${label}: ${GROUPS.map(([k, t]) => `${share[k]}% aged ${t}`).join(', ')}`}>
        {GROUPS.map(([k, t]) => <span key={k} style={{ flexGrow: share[k] }}>{share[k] > 9 ? `${t} · ${share[k]}%` : ''}</span>)}
      </div>
    </div>
  );
}

export function Ground({ label, value }: { label: string; value: number }) {
  return (
    <div className="ground">
      <p><b>{value.toFixed(1)}%</b> {label}</p>
      <span><i style={bar(value / 100)} /></span>
    </div>
  );
}

export function Reports({ profile }: { profile: Profile }) {
  const chips = reports(profile);
  if (!chips.length) return <p className="lede">We found no 2026 report naming {profile.name} in the lists we have.</p>;
  return (
    <ul className="chips">
      {chips.map((c) => <li key={c.key}><b>{c.when}</b> {c.text}. <a href={c.url} target="_blank" rel="noreferrer">Report</a></li>)}
    </ul>
  );
}

export const cityAges = city.age;
