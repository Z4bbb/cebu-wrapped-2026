import geo from '../../../data/publication/barangays.geojson?raw';

type Ring = [number, number][];
interface Feature {
  properties: { psgc: string; name: string };
  geometry: { type: 'Polygon'; coordinates: Ring[] } | { type: 'MultiPolygon'; coordinates: Ring[][] };
}

const features = (JSON.parse(geo) as { features: Feature[] }).features;
const polygons = (f: Feature) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
const points = features.flatMap((f) => polygons(f).flat(2));
const lon = points.map((p) => p[0]);
const lat = points.map((p) => p[1]);
const [west, east, south, north] = [Math.min(...lon), Math.max(...lon), Math.min(...lat), Math.max(...lat)];
// at this size a flat projection with a latitude correction is indistinguishable from a true one
const k = Math.cos((((north + south) / 2) * Math.PI) / 180);
const scale = 1000 / ((east - west) * k);

export const WIDTH = 1000;
export const HEIGHT = Math.ceil((north - south) * scale);
export const BOUNDARY_CREDIT = 'Boundaries: NAMRIA and PSA, prepared by UN OCHA (CC BY-IGO), simplified.';

/** A corner is turned, not cut: each one is eased by up to `SOFT` map units, about 60 metres, and never by more than half its shorter side. */
const SOFT = 4;
const soft = (ring: Ring) => {
  const p = ring.slice(0, -1).map(([x, y]) => [(x - west) * k * scale, (north - y) * scale]);
  return p.map((at, i) => {
    const toward = (to: number[]) => {
      const far = Math.hypot(to[0] - at[0], to[1] - at[1]) || 1;
      const t = Math.min(SOFT, far / 2) / far;
      return `${(at[0] + (to[0] - at[0]) * t).toFixed(1)},${(at[1] + (to[1] - at[1]) * t).toFixed(1)}`;
    };
    return `${i ? 'L' : 'M'}${toward(p[(i || p.length) - 1])}Q${at[0].toFixed(1)},${at[1].toFixed(1)} ${toward(p[(i + 1) % p.length])}`;
  }).join('') + 'Z';
};

export const shapes = features.map((f) => {
  const rings = polygons(f).flat();
  const all = rings.flat();
  return {
    psgc: f.properties.psgc,
    name: f.properties.name,
    y: (north - all.reduce((s, p) => s + p[1], 0) / all.length) * scale,
    d: rings.map(soft).join(''),
  };
});

/** Longitude and latitude to map units. */
export const project = ([x, y]: number[]): [number, number] => [(x - west) * k * scale, (north - y) * scale];

export type Box = [x0: number, y0: number, x1: number, y1: number];
export const boxOf = (pts: number[][]): Box => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
export const pad = ([a, b, c, d]: Box, by: number): Box => [a - by, b - by, c + by, d + by];
export const boxOfBarangays = (psgcs: Iterable<string>): Box => {
  const wanted = new Set(psgcs);
  return boxOf(features.filter((f) => wanted.has(f.properties.psgc)).flatMap((f) => polygons(f).flat(2)).map(project));
};
export const silhouette = shapes.map((s) => s.d).join('');
