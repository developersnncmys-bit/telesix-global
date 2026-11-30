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

/* Subscription model so consumers can start with an empty cloud and get
   notified once the deferred computation finishes. */
type Listener = (dots: [number, number][]) => void;
const _listeners = new Set<Listener>();

export function subscribeLandDots(n: number, fn: Listener): () => void {
  if (_cached && _cached.length > 0) {
    // Immediate — cache already warm.
    fn(_cached);
    return () => {};
  }
  _listeners.add(fn);
  // Kick off the computation if not already scheduled.
  prefetchLandDots(n);
  return () => {
    _listeners.delete(fn);
  };
}

let _scheduled = false;

/* Chunked Fibonacci sampler — spreads the ~2.6M ray-cast operations across
   several animation frames instead of a single blocking call. This way no
   single frame takes more than ~12ms, so hydration, animations, and scroll
   all stay smooth on Vercel production too. */
function chunkedSample(n: number, onDone: (dots: [number, number][]) => void): void {
  const polys = extractPolygons();
  const out: [number, number][] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  // Larger chunk — the reduced total sample count (now ~2500) finishes in
  // a single frame, so the globe's land dots are visible immediately on
  // reload instead of trickling in over ~5 animation frames.
  const CHUNK = 3000;
  let i = 0;

  const step = () => {
    const end = Math.min(n, i + CHUNK);
    for (; i < end; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = (Math.atan2(z, x) * 180) / Math.PI;
      if (isLand(lat, lon, polys)) out.push([lat, lon]);
    }
    if (i < n) {
      requestAnimationFrame(step);
    } else {
      _cached = out;
      onDone(out);
    }
  };
  requestAnimationFrame(step);
}

export function prefetchLandDots(n = 5000): void {
  if (_cached || _scheduled) return;
  _scheduled = true;
  const notify = (pts: [number, number][]) => {
    _listeners.forEach((fn) => fn(pts));
    _listeners.clear();
  };
  // Defer the first chunk slightly so hydration isn't contended.
  const kick = () => chunkedSample(n, notify);
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(kick, { timeout: 300 });
  } else {
    setTimeout(kick, 0);
  }
}

/* Kick off as soon as this module is imported on the client.
   Match the count actually used by <DottedGlobe/> so the first subscribe
   call gets served from the warm cache immediately. */
if (typeof window !== "undefined") {
  prefetchLandDots(2500);
}
