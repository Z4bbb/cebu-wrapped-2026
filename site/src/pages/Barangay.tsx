import { find, fmt } from '../barangay';
import { AgeBar, cityAges, Ground, Reports, Years } from '../components/barangayBlocks';
import { BOUNDARY_CREDIT } from '../components/cityShape';
import { city } from '../data';

export function Barangay({ psgc }: { psgc: string }) {
  const p = find(psgc);
  if (!p) return <main className="page"><p><a href="#/">← Story view</a></p><h1>Barangay not found</h1></main>;
  const e = p.modeled_exposure_area_pct;
  return (
    <main className="page barangay">
      <p><a href="#/">← Story view</a> · <a href="#/sources">Sources</a></p>
      <h1>{p.name}, Cebu City</h1>

      <h2>People</h2>
      <p><b>{fmt(p.population['2024'])}</b> people in {fmt(p.households_2024)} households, {p.household_size_2024} per household (2024 census). Ranked {p.rank_of_80.population_2024} of 80 by population.</p>
      <Years population={p.population} />
      <p>All of Cebu City had {fmt(city.populationByYear['2024'])} people in 2024.</p>
      {p.flags.length > 0 && <p><b>Note:</b> this barangay&rsquo;s population series changes abruptly between censuses ({Object.values(p.population).map(fmt).join(', ')}). Treat the trend with caution.</p>}

      <h2>Age, 2020 census</h2>
      <AgeBar label={p.name} share={p.age_share_pct['2020']} />
      <AgeBar label="Cebu City" share={cityAges} />

      <h2>Area and density</h2>
      <p>About {p.land_area_km2_computed.toFixed(2)} km², and {fmt(p.density_per_km2_2024_derived)} people per km². The area is computed from boundary shapes, so it may differ from official figures.</p>

      <h2>Modeled exposure</h2>
      <Ground value={e.flood_5yr_medium_high} label="of land in a medium or high flood zone, 5-year rain." />
      <Ground value={e.flood_100yr_medium_high} label="in a medium or high flood zone, 100-year rain." />
      <Ground value={e.landslide_medium_high} label="in a medium or high landslide zone." />
      <Ground value={e.storm_surge_ssa4_any} label="in a storm surge zone (advisory level 4)." />
      <p>Modeled exposure is not damage or a 2026 event.</p>

      <h2>In 2026 reports</h2>
      <Reports profile={p} />
      <p>Not being named does not mean it was not affected.</p>

      <p className="credit">{BOUNDARY_CREDIT} Population, households and age: Philippine Statistics Authority. Hazard models: Project NOAH (ODbL 1.0).</p>
    </main>
  );
}
