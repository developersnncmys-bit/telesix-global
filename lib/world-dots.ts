/**
 * Samples geographically accurate land positions using Fibonacci sphere
 * distribution (evenly spaced, no pole clustering) filtered by real
 * world-atlas land polygons.
 */
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/land-110m.json";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";

type Ring = number[][]; // array of [lon, lat]
type Poly = Ring[];    // outer ring + holes

function extractPolygons(): Poly[] {
  const land = feature(
    worldAtlas as unknown as Parameters<typeof feature>[0],
    (worldAtlas as unknown as { objects: { land: Parameters<typeof feature>[1] } }).objects.land,
  ) as Feature | FeatureCollection;

  const polys: Poly[] = [];
  const pushGeom = (g: Polygon | MultiPolygon) => {
    if (g.type === "Polygon") polys.push(g.coordinates as Poly);
    else if (g.type === "MultiPolygon") {
      for (const p of g.coordinates as Poly[]) polys.push(p);
    }
  };
  if ("features" in land) {
    for (const f of land.features) {
      if (f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon") {
        pushGeom(f.geometry as Polygon | MultiPolygon);
      }
    }
  } else if (land.geometry.type === "Polygon" || land.geometry.type === "MultiPolygon") {
    pushGeom(land.geometry as Polygon | MultiPolygon);
  }
  return polys;
}

/** Ray-casting point-in-polygon. Coordinates stored as [lon, lat]. */
function pointInRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lat: number, lon: number, polys: Poly[]): boolean {
  for (const poly of polys) {
    if (pointInRing(lon, lat, poly[0])) {
      let inHole = false;
      for (let i = 1; i < poly.length; i++) {
        if (pointInRing(lon, lat, poly[i])) { inHole = true; break; }
      }
      if (!inHole) return true;
    }
  }
  return false;
}

/**
 * Fibonacci sphere → land-filtered dots.
 * N candidate points are distributed evenly across the sphere using the
 * golden-angle spiral. Each is tested against actual world land polygons;
 * only land positions are retained. No pole clustering, correct density.
 *
 * Returns [lat, lon] tuples suitable for lat/lon → (x,y,z) projection.
 */
let _cached: [number, number][] | null = null;
export function fibonacciLandDots(n = 10000): [number, number][] {
  if (_cached && _cached.length > 0) return _cached;
  const polys = extractPolygons();
  const out: [number, number][] = [];
  const phi = Math.PI * (3 - Math.sqrt(5)); // golden angle

  for (let i = 0; i < n; i++) {
    // y evenly spaced in [-1, 1]
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = phi * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    // Convert back to (lat, lon) in degrees
    const lat = (Math.asin(y) * 180) / Math.PI;
    const lon = (Math.atan2(z, x) * 180) / Math.PI;
    if (isLand(lat, lon, polys)) out.push([lat, lon]);
  }
  _cached = out;
  return out;
}

/* Back-compat for any older callers. */
export function worldLandDots(stepLat = 2, _stepLon = 2): [number, number][] {
  // Density correlates roughly with (180/stepLat)^2 Fibonacci samples.
  const n = Math.max(5000, Math.round((180 / stepLat) * (180 / stepLat) * 2));
  return fibonacciLandDots(n);
}
