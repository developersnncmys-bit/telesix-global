import { feature } from "topojson-client";
import landTopo from "world-atlas/land-110m.json";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";

const landGeo = feature(
  landTopo as unknown as Parameters<typeof feature>[0],
  (landTopo as { objects: { land: unknown } }).objects.land as Parameters<typeof feature>[1],
) as unknown as FeatureCollection<MultiPolygon | Polygon>;

const polygons: [number, number][][][] = [];
for (const f of landGeo.features) {
  if (f.geometry.type === "Polygon") {
    polygons.push(f.geometry.coordinates as [number, number][][]);
  } else {
    for (const poly of f.geometry.coordinates) {
      polygons.push(poly as [number, number][][]);
    }
  }
}

function pointInRing(lon: number, lat: number, ring: [number, number][]): boolean {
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

export function isLand(lat: number, lon: number): boolean {
  for (const poly of polygons) {
    if (!pointInRing(lon, lat, poly[0])) continue;
    let inHole = false;
    for (let h = 1; h < poly.length; h++) {
      if (pointInRing(lon, lat, poly[h])) { inHole = true; break; }
    }
    if (!inHole) return true;
  }
  return false;
}
