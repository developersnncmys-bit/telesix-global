"use client";

/**
 * Globe3D — Stages 1, 2 & 3
 * ---------------------------------------------------------------------
 * Cinematic 3D Earth for the Telesix Global hero. Palette is 100%
 * brand doc (Edition 01, Dec 2026):
 *
 *   ✅ Ocean            → Espresso metallic (#1C1512)            — Stage 1
 *   ✅ Continents       → Raised bronze / muted Royal Gold       — Stage 2
 *   ✅ Rim halo         → Royal Gold Fresnel atmosphere          — Stage 3
 *   ✅ Cities           → Illuminated Royal Gold points           — Stage 4
 *   ✅ Hub              → Gurugram glow + pulse rings             — Stage 5
 *   ✅ Signal journeys  → Jewel-tone in / Royal Gold return       — Stage 6
 *   ✅ Camera           → Scroll-driven cinematic push-in         — Stage 7
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars, Html } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/land-110m.json";
import type { Feature, FeatureCollection, Polygon, MultiPolygon } from "geojson";
import { getCachedLandDots } from "@/lib/world-dots";
import { ACTIVE_SCENARIO, CITY_UTC_OFFSET_FROM_NY } from "@/lib/active-scenario";

/* =====================================================================
   CONTINENTS — world-atlas land polygons, triangulated and projected to
   a sphere at radius 1.008 (just raised above the Espresso ocean).

   Why this approach: it gives us true, geographically accurate shapes
   for every landmass, with real PBR lighting on the brand bronze
   material — matching the United Carriers reference's "raised
   continent" quality without needing any texture assets.
===================================================================== */

/* lat/lon in degrees → unit sphere vector at the given radius. */
function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new THREE.Vector3(
    r * Math.cos(la) * Math.sin(lo),
    r * Math.sin(la),
    r * Math.cos(la) * Math.cos(lo),
  );
}

/* Module-level geometry cache: the triangulation is heavy-ish (~80ms on
   a laptop) so we only pay for it on the very first render across the
   session. All later Globe3D mounts reuse the same BufferGeometry. */
let _continentsGeo: THREE.BufferGeometry | null = null;

/* --- Soft circular sprite texture — used as the `map` on every Points
       material so particles render as round dots instead of the default
       square/cross quads. Cached once per session. --- */
let _circleTex: THREE.CanvasTexture | null = null;
function getCircleTexture(): THREE.CanvasTexture {
  if (_circleTex) return _circleTex;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.9)");
  g.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  _circleTex = new THREE.CanvasTexture(canvas);
  _circleTex.anisotropy = 4;
  return _circleTex;
}

/* =====================================================================
   LAND MASK — rasterize world-atlas polygons to a binary equirectangular
   canvas ONCE per session. O(1) land lookup per sample => we can afford
   uniformly-distributed Fibonacci sphere sampling at high density
   without hot-path ray-casting against polygon rings.
===================================================================== */
type LandMask = { width: number; height: number; data: Uint8ClampedArray };
let _landMask: LandMask | null = null;

function buildLandMask(): LandMask | null {
  if (_landMask) return _landMask;
  if (typeof document === "undefined") return null;

  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Transparent background (ocean = no alpha).
  ctx.clearRect(0, 0, width, height);

  const land = feature(
    worldAtlas as unknown as Parameters<typeof feature>[0],
    (worldAtlas as unknown as { objects: { land: Parameters<typeof feature>[1] } })
      .objects.land,
  ) as Feature | FeatureCollection;

  const drawPolygon = (polygon: number[][][]) => {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    polygon[0].forEach(([lon, lat], i) => {
      const x = ((lon + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    // Punch out holes (lakes / inland seas) via destination-out.
    for (let h = 1; h < polygon.length; h++) {
      const prev = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      polygon[h].forEach(([lon, lat], i) => {
        const x = ((lon + 180) / 360) * width;
        const y = ((90 - lat) / 180) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = prev;
    }
  };

  const walk = (g: Polygon | MultiPolygon) => {
    if (g.type === "Polygon") drawPolygon(g.coordinates as number[][][]);
    else if (g.type === "MultiPolygon") {
      for (const p of g.coordinates as number[][][][]) drawPolygon(p);
    }
  };

  if ("features" in land) {
    for (const f of land.features) {
      if (f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon") {
        walk(f.geometry as Polygon | MultiPolygon);
      }
    }
  } else if (land.geometry.type === "Polygon" || land.geometry.type === "MultiPolygon") {
    walk(land.geometry as Polygon | MultiPolygon);
  }

  _landMask = {
    width,
    height,
    data: ctx.getImageData(0, 0, width, height).data,
  };
  return _landMask;
}

function isLandAt(lat: number, lon: number, mask: LandMask): boolean {
  const u = ((lon + 180) / 360) * mask.width;
  const v = ((90 - lat) / 180) * mask.height;
  const x = Math.min(mask.width - 1, Math.max(0, Math.floor(u)));
  const y = Math.min(mask.height - 1, Math.max(0, Math.floor(v)));
  // Alpha channel is non-zero where we filled land.
  return mask.data[(y * mask.width + x) * 4 + 3] > 128;
}

/* --- FIBONACCI SPHERE SAMPLING, SPLIT BY COAST / INTERIOR.
       The previous lat/lon grid produced particles arranged in curved
       parallels because every row shared the same y coordinate — the
       eye reads this as "densely packed curved rows". A golden-angle
       Fibonacci spiral produces quasi-uniform spherical coverage with
       NO alignment along any axis: consecutive points land anywhere on
       the sphere via (y step = 2/N, azimuth step = golden angle), so
       there's no visible banding at any latitude.

       Each candidate is tested against the landmask; survivors are then
       classified by probing a small angular ring around them — any
       probe hitting water marks the point as COAST, otherwise it's
       INTERIOR. Coast and interior render as independent <points>
       layers with different shader uniforms. --- */
let _continentCoastCache:    Float32Array | null = null;
let _continentInteriorCache: Float32Array | null = null;

function sampleContinentLayers(radius: number): {
  coast: Float32Array;
  interior: Float32Array;
} {
  if (_continentCoastCache && _continentInteriorCache) {
    return { coast: _continentCoastCache, interior: _continentInteriorCache };
  }
  const mask = buildLandMask();
  if (!mask) {
    _continentCoastCache = new Float32Array();
    _continentInteriorCache = new Float32Array();
    return { coast: _continentCoastCache, interior: _continentInteriorCache };
  }

  // 24k Fibonacci candidates → ~7k land hits (~29% of sphere is land).
  // After coast classification, that lands around ~2.3k coast + ~4.7k
  // interior — enough visual density without the ~600ms synchronous
  // cost of a 44k-candidate loop on first mount.
  const CANDIDATES      = 24000;
  const GOLDEN_ANGLE    = Math.PI * (3 - Math.sqrt(5)); // 2π / φ²
  const COAST_PROBE_DEG = 0.55; // small angular ring for coast detection

  const coastPos:    number[] = [];
  const interiorPos: number[] = [];

  for (let i = 0; i < CANDIDATES; i++) {
    // Classic Fibonacci sphere — y walks linearly from +1 to -1, azimuth
    // advances by the golden angle each step.
    const y     = 1 - (i / (CANDIDATES - 1)) * 2;
    const rXZ   = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * GOLDEN_ANGLE;
    const x     = Math.cos(theta) * rXZ;
    const z     = Math.sin(theta) * rXZ;

    // Convert back to lat/lon for the landmask lookup.
    const lat = (Math.asin(y) * 180) / Math.PI;
    const lon = (Math.atan2(x, z) * 180) / Math.PI;

    if (!isLandAt(lat, lon, mask)) continue;

    // Coast test — probe a small angular ring. Longitude step scaled
    // by 1/cos(lat) so the probe distance stays constant (great-circle
    // distance) regardless of latitude.
    const nCos = Math.cos((lat * Math.PI) / 180);
    const lonStep = nCos > 0.05 ? COAST_PROBE_DEG / nCos : COAST_PROBE_DEG;
    let isCoast = false;
    const probes: Array<[number, number]> = [
      [ COAST_PROBE_DEG,          0],
      [-COAST_PROBE_DEG,          0],
      [ 0,                 lonStep],
      [ 0,                -lonStep],
      [ COAST_PROBE_DEG,   lonStep],
      [ COAST_PROBE_DEG,  -lonStep],
      [-COAST_PROBE_DEG,   lonStep],
      [-COAST_PROBE_DEG,  -lonStep],
    ];
    for (const [dLat, dLon] of probes) {
      const nLat = lat + dLat;
      if (nLat < -90 || nLat > 90) { isCoast = true; break; }
      if (!isLandAt(nLat, lon + dLon, mask)) { isCoast = true; break; }
    }

    const px = x * radius;
    const py = y * radius;
    const pz = z * radius;

    if (isCoast) coastPos.push(px, py, pz);
    else         interiorPos.push(px, py, pz);
  }

  _continentCoastCache    = new Float32Array(coastPos);
  _continentInteriorCache = new Float32Array(interiorPos);
  return { coast: _continentCoastCache, interior: _continentInteriorCache };
}

/* --- ASYNC CHUNKED SAMPLER.
       Same algorithm as sampleContinentLayers but spread across multiple
       animation frames so no single frame blocks for more than ~8ms.
       This lets the globe sphere + atmosphere paint on the very first
       frame — the land dots arrive and fade in over the next ~5 frames.

       Module-level subscription set: consumers (ContinentParticles) call
       subscribeContinentSamples and receive the data when it's ready.
       If the cache is already warm, the callback fires synchronously. --- */
type SampleData = { coast: Float32Array; interior: Float32Array };
let _samplingScheduled = false;
const _sampleListeners = new Set<(data: SampleData) => void>();

function notifySampleListeners(data: SampleData) {
  _sampleListeners.forEach((fn) => fn(data));
  _sampleListeners.clear();
}

function startAsyncContinentSampling(radius: number) {
  if (_samplingScheduled) return;
  if (_continentCoastCache && _continentInteriorCache) return;
  _samplingScheduled = true;

  const begin = () => {
    const mask = buildLandMask();
    if (!mask) {
      _continentCoastCache = new Float32Array();
      _continentInteriorCache = new Float32Array();
      notifySampleListeners({
        coast: _continentCoastCache,
        interior: _continentInteriorCache,
      });
      return;
    }

    const CANDIDATES      = 24000;
    const GOLDEN_ANGLE    = Math.PI * (3 - Math.sqrt(5));
    const COAST_PROBE_DEG = 0.55;
    const CHUNK           = 4000; // ~5 frames to complete 24k candidates

    const coastPos:    number[] = [];
    const interiorPos: number[] = [];
    let i = 0;

    const step = () => {
      const end = Math.min(CANDIDATES, i + CHUNK);
      for (; i < end; i++) {
        const y     = 1 - (i / (CANDIDATES - 1)) * 2;
        const rXZ   = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = i * GOLDEN_ANGLE;
        const x     = Math.cos(theta) * rXZ;
        const z     = Math.sin(theta) * rXZ;

        const lat = (Math.asin(y) * 180) / Math.PI;
        const lon = (Math.atan2(x, z) * 180) / Math.PI;

        if (!isLandAt(lat, lon, mask)) continue;

        const nCos = Math.cos((lat * Math.PI) / 180);
        const lonStep = nCos > 0.05 ? COAST_PROBE_DEG / nCos : COAST_PROBE_DEG;
        let isCoast = false;
        const probes: Array<[number, number]> = [
          [ COAST_PROBE_DEG,          0],
          [-COAST_PROBE_DEG,          0],
          [ 0,                 lonStep],
          [ 0,                -lonStep],
          [ COAST_PROBE_DEG,   lonStep],
          [ COAST_PROBE_DEG,  -lonStep],
          [-COAST_PROBE_DEG,   lonStep],
          [-COAST_PROBE_DEG,  -lonStep],
        ];
        for (const [dLat, dLon] of probes) {
          const nLat = lat + dLat;
          if (nLat < -90 || nLat > 90) { isCoast = true; break; }
          if (!isLandAt(nLat, lon + dLon, mask)) { isCoast = true; break; }
        }

        const px = x * radius;
        const py = y * radius;
        const pz = z * radius;

        if (isCoast) coastPos.push(px, py, pz);
        else         interiorPos.push(px, py, pz);
      }
      if (i < CANDIDATES) {
        requestAnimationFrame(step);
      } else {
        _continentCoastCache    = new Float32Array(coastPos);
        _continentInteriorCache = new Float32Array(interiorPos);
        notifySampleListeners({
          coast: _continentCoastCache,
          interior: _continentInteriorCache,
        });
      }
    };
    requestAnimationFrame(step);
  };

  if (typeof window !== "undefined") {
    const w = window as typeof window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      w.requestIdleCallback(begin, { timeout: 200 });
    } else {
      setTimeout(begin, 0);
    }
  }
}

function subscribeContinentSamples(fn: (data: SampleData) => void): () => void {
  if (_continentCoastCache && _continentInteriorCache) {
    fn({ coast: _continentCoastCache, interior: _continentInteriorCache });
    return () => {};
  }
  _sampleListeners.add(fn);
  startAsyncContinentSampling(1.004);
  return () => {
    _sampleListeners.delete(fn);
  };
}

/* Kick off sampling as soon as the module loads on the client — before
   Canvas mounts, before the first Hero frame paints. On a fast device
   the data is often ready by the time ContinentParticles subscribes. */
if (typeof window !== "undefined") {
  startAsyncContinentSampling(1.004);
}

/* --- Custom point-sprite shaders.
       Vertex: fixed `gl_PointSize` in physical pixels (no attenuation)
       so particles never stretch near the sphere's limb.
       Fragment: AA circular mask via `gl_PointCoord`. Hard inside,
       1-pixel-ish smooth edge. `discard` outside so we never contribute
       colour OR depth beyond the circle — nothing bleeds into neighbours.
--- */
const PARTICLE_VERT = /* glsl */ `
  uniform float uSize;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize;
  }
`;
const PARTICLE_FRAG = /* glsl */ `
  uniform float uOpacity;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float a = 1.0 - smoothstep(0.42, 0.5, d);
    gl_FragColor = vec4(1.0, 1.0, 1.0, a * uOpacity);
  }
`;

/* --- Arc shaders.
       The tube geometry's U-coordinate runs 0 → 1 along the tube length;
       V runs around the cross-section. Fragments outside the live
       [uStartT, uEndT] window are DISCARDed so only the drawn portion of
       the arc renders. Updating the two uniforms per-frame animates the
       arc's visible length without rebuilding geometry. --- */
const ARC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const ARC_FRAG = /* glsl */ `
  uniform vec3  uColor;
  uniform float uOpacity;
  uniform float uStartT;
  uniform float uEndT;
  varying vec2  vUv;
  void main() {
    if (vUv.x < uStartT || vUv.x > uEndT) discard;
    gl_FragColor = vec4(uColor, uOpacity);
  }
`;

function buildContinentsGeometry(radius: number): THREE.BufferGeometry {
  if (_continentsGeo) return _continentsGeo;

  const land = feature(
    worldAtlas as unknown as Parameters<typeof feature>[0],
    (worldAtlas as unknown as { objects: { land: Parameters<typeof feature>[1] } })
      .objects.land,
  ) as Feature | FeatureCollection;

  const positions: number[] = [];
  const normals: number[] = [];

  const processPolygon = (polygon: number[][][]) => {
    const outer = polygon[0]; // [lon, lat][]
    const holeRings = polygon.slice(1);

    // Triangulate in 2D (lon, lat) space using three.js's earcut port.
    const outerV2 = outer.map(([lon, lat]) => new THREE.Vector2(lon, lat));
    const holesV2 = holeRings.map((ring) =>
      ring.map(([lon, lat]) => new THREE.Vector2(lon, lat)),
    );
    const triangles = THREE.ShapeUtils.triangulateShape(outerV2, holesV2);

    // Flatten the vertex list (outer + all hole verts) to index into.
    const allV2 = [...outerV2, ...holesV2.flat()];

    for (const tri of triangles) {
      const [i0, i1, i2] = tri;
      const p0 = allV2[i0], p1 = allV2[i1], p2 = allV2[i2];

      const v0 = latLonToVec3(p0.y, p0.x, radius);
      const v1 = latLonToVec3(p1.y, p1.x, radius);
      const v2 = latLonToVec3(p2.y, p2.x, radius);

      positions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
      // Normal = position normalized → the sphere surface normal.
      const n0 = v0.clone().normalize();
      const n1 = v1.clone().normalize();
      const n2 = v2.clone().normalize();
      normals.push(n0.x, n0.y, n0.z, n1.x, n1.y, n1.z, n2.x, n2.y, n2.z);
    }
  };

  const pushGeom = (g: Polygon | MultiPolygon) => {
    if (g.type === "Polygon") processPolygon(g.coordinates as number[][][]);
    else if (g.type === "MultiPolygon") {
      for (const p of g.coordinates as number[][][][]) processPolygon(p);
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

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.computeBoundingSphere();

  _continentsGeo = geo;
  return geo;
}

/* ---------------------------------------------------------------------
   Continents mesh — single buffer geometry of all landmasses, sits at
   r = 1.008 (just raised above the Espresso ocean).
--------------------------------------------------------------------- */
/* =====================================================================
   CONTINENT PARTICLES — two independent layers sampled from the same
   equal-area grid, classified by proximity to water:

     • COAST layer     → fine white particles tracing coastlines + island
                         outlines. Larger + ~90% opacity so the globe's
                         geographical silhouette reads clearly.
     • INTERIOR layer  → delicate low-opacity fill inside each landmass.
                         Smaller sprite + ~28% opacity + 33% subsampled
                         density so it never competes with the coast.

   Both layers are pure #FFFFFF so the brand-coloured atmosphere stays
   independent and never bleeds into the land. Depth-write is on so
   rear-hemisphere particles are occluded by the opaque ocean sphere.
===================================================================== */
function ContinentParticles() {
  // Deferred sampling — on first mount sampleContinentLayers is NOT run
  // inside useMemo (would block React's render phase for ~500ms+). Instead
  // we read the cache; if empty, subscribe and let the module-level async
  // sampler populate it off the hot path. Component re-renders when data
  // arrives.
  const [samples, setSamples] = useState<SampleData | null>(() => {
    if (_continentCoastCache && _continentInteriorCache) {
      return { coast: _continentCoastCache, interior: _continentInteriorCache };
    }
    return null;
  });
  const { gl } = useThree();
  const dpr = gl.getPixelRatio();

  useEffect(() => {
    if (samples) return;
    return subscribeContinentSamples(setSamples);
  }, [samples]);

  const coastGeo = useMemo(() => {
    if (!samples) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(samples.coast, 3));
    return g;
  }, [samples]);
  const interiorGeo = useMemo(() => {
    if (!samples) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(samples.interior, 3));
    return g;
  }, [samples]);

  const coastUniforms = useMemo(
    () => ({ uSize: { value: 1.55 * dpr }, uOpacity: { value: 1.6 } }),
    [dpr],
  );
  const interiorUniforms = useMemo(
    () => ({ uSize: { value: 1.20 * dpr }, uOpacity: { value: 0.53 } }),
    [dpr],
  );

  if (!coastGeo || !interiorGeo) return null;

  return (
    <>
      {/* Interior fill — renders first so the brighter coast layer
          composites on top wherever the two overlap at a pixel. */}
      <points geometry={interiorGeo} renderOrder={1}>
        <shaderMaterial
          vertexShader={PARTICLE_VERT}
          fragmentShader={PARTICLE_FRAG}
          uniforms={interiorUniforms}
          transparent
          depthTest
          depthWrite
          toneMapped={false}
        />
      </points>
      {/* Coastline outline — same shader, higher opacity uniform. */}
      <points geometry={coastGeo} renderOrder={2}>
        <shaderMaterial
          vertexShader={PARTICLE_VERT}
          fragmentShader={PARTICLE_FRAG}
          uniforms={coastUniforms}
          transparent
          depthTest
          depthWrite
          toneMapped={false}
        />
      </points>
    </>
  );
}

/* =====================================================================
   CITIES — illuminated Royal Gold points sitting on the globe surface.
   Each is a small MeshBasicMaterial sphere (fully lit, always visible
   regardless of the lighting rig) at the real lat/lon.

   Gurugram is rendered with a brighter, slightly larger marker — this
   is the Telesix hub. Stage 5 will layer the pulse rings + glow onto it.
===================================================================== */
const CITIES: { name: string; lat: number; lon: number }[] = [
  { name: "New York",     lat:  40.71, lon: -74.01 },
  { name: "Toronto",      lat:  43.65, lon: -79.38 },
  { name: "Miami",        lat:  25.76, lon: -80.19 },
  { name: "London",       lat:  51.51, lon:  -0.13 },
  { name: "Paris",        lat:  48.86, lon:   2.35 },
  { name: "Dubai",        lat:  25.20, lon:  55.27 },
  { name: "Johannesburg", lat: -26.20, lon:  28.05 },
  { name: "Singapore",    lat:   1.35, lon: 103.82 },
  { name: "Tokyo",        lat:  35.68, lon: 139.69 },
  { name: "Sydney",       lat: -33.87, lon: 151.21 },
];
const GURUGRAM = { lat: 28.46, lon: 77.03 };
const CITY_SURFACE_R = 1.014; // Just above continents (1.008).

function CityPoint({ lat, lon }: { lat: number; lon: number }) {
  const pos = useMemo(() => latLonToVec3(lat, lon, CITY_SURFACE_R), [lat, lon]);
  return (
    <group position={pos}>
      {/* Tiny gold pinprick marking a signal origin. Normal alpha only. */}
      <mesh>
        <sphereGeometry args={[0.005, 10, 10]} />
        <meshBasicMaterial color="#C8A855" toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.012, 14, 14]} />
        <meshBasicMaterial
          color="#C8A855"
          transparent
          opacity={0.35}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* --- Persistent city marker: single Royal Gold dot + pill label.
       Visible for every front-facing city throughout the scroll. Hides
       only when the city rotates to the back hemisphere. --- */
function CityMarker({ name, lat, lon }: { name: string; lat: number; lon: number }) {
  const pos = useMemo(() => latLonToVec3(lat, lon, CITY_SURFACE_R), [lat, lon]);
  const groupRef = useRef<THREE.Group>(null);
  const [labelVisible, setLabelVisible] = useState(true);

  useFrame(() => {
    const yRot = EARTH_STATE.yaw;
    const cosY = Math.cos(yRot);
    const sinY = Math.sin(yRot);
    const worldZ = -pos.x * sinY + pos.z * cosY;
    const front = worldZ > 0.1;
    if (groupRef.current) groupRef.current.visible = front;
    setLabelVisible(front);
  });

  return (
    <group ref={groupRef} position={pos}>
      <mesh>
        <sphereGeometry args={[0.011, 12, 12]} />
        <meshBasicMaterial color="#C8A855" toneMapped={false} />
      </mesh>
      {labelVisible && (
        <Html
          position={[0, 0, 0]}
          zIndexRange={[15, 5]}
          style={{
            pointerEvents: "none",
            transform: "translate(14px, -50%)",
          }}
        >
          <div style={globeLabelStyle(false)}>{name.toUpperCase()}</div>
        </Html>
      )}
    </group>
  );
}

/* =====================================================================
   GURUGRAM HUB — the "Telesix" node. Brighter core + three pulse rings
   that expand outward, lying tangent to the sphere surface.
===================================================================== */

const PULSE_CYCLE_S = 5.5; // Slow 5.5s breath — a quiet rhythm, not a ping.

function PulseRing({
  position,
  orientation,
  delay,
}: {
  position: THREE.Vector3;
  orientation: THREE.Quaternion;
  delay: number;
}) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = ((state.clock.elapsedTime + delay) % PULSE_CYCLE_S) / PULSE_CYCLE_S;
    // Expanding ring with ease-out fade:
    //   Scale 1 → 2.2 so the ring travels visibly outward from the hub.
    //   Opacity uses (1-t)^2 — quadratic ease-out — so it stays bright
    //   at the hub then glides smoothly to invisible, instead of a flat
    //   linear fade that looks mechanical.
    //   Peak opacity 0.55 — subtle but clearly visible against the dark body.
    //   zoomFade multiplier — ring fades out as the camera pushes in
    //   (SCROLL_STATE.pushIn) so it doesn't fill the whole viewport
    //   during the Gurugram close-up. Fully hidden by pushIn ≥ 0.5.
    const ease = (1 - t) * (1 - t);
    const zoomFade = Math.max(0, 1 - SCROLL_STATE.pushIn * 2);
    const scale   = 1 + t * 1.2;
    const opacity = ease * 0.55 * zoomFade;
    if (meshRef.current) meshRef.current.scale.set(scale, scale, 1);
    if (matRef.current) matRef.current.opacity = opacity;
  });

  return (
    <mesh ref={meshRef} position={position} quaternion={orientation}>
      {/* Thin ring, tangent to sphere. 0.028 → 0.033 = 5-unit stroke so
          it reads as a visible outline, not a hairline. */}
      <ringGeometry args={[0.028, 0.033, 64]} />
      <meshBasicMaterial
        ref={matRef}
        color="#C8A855"
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/* Shared mutable singleton — Earth writes its current Y rotation here
   every frame, label components read it to compute whether their
   geographical anchor is on the front or rear hemisphere. Avoids
   cross-component ref plumbing. */
const EARTH_STATE = {
  yaw: 0,
  /** Set by the scheduler whenever the active scenario changes. Earth
   *  smoothly lerps `yaw` toward this value so the active origin city
   *  AND Gurugram both stay visible on the front hemisphere. */
  targetYaw: -(30 * Math.PI) / 180,
};

/* Live cross-component globe state. The event scheduler writes here when
   the primary capability changes; the atmosphere shader polls it inside
   useFrame. Kept as a mutable singleton to avoid re-renders. */
const ATMOSPHERE_STATE = {
  targetAccent: new THREE.Color("#C8A855"), // starts at Royal Gold (hub anchor)
};

/* Shared scroll progress — written by CameraRig each frame, read by
   components that should fade / adjust based on push-in state. Kept as
   a mutable singleton to avoid re-renders. */
const SCROLL_STATE = {
  pushIn: 0, // 0 = overview, 1 = full close-up
};

/* Shared pill style for ALL globe labels (hub + business event) so
   they read as one consistent system — same dimensions, typography,
   border, and padding regardless of content. */
function globeLabelStyle(_isHub: boolean): React.CSSProperties {
  return {
    fontFamily: "var(--font-sans), system-ui, sans-serif",
    fontSize: "9px",
    fontWeight: 600,
    letterSpacing: "0.14em",
    lineHeight: 1,
    color: "#F4ECDC",
    background: "#000000",
    padding: "5px 10px",
    whiteSpace: "nowrap",
    textTransform: "uppercase",
  };
}

function GurugramHub() {
  const pos = useMemo(() => latLonToVec3(GURUGRAM.lat, GURUGRAM.lon, CITY_SURFACE_R), []);
  const [visible, setVisible] = useState(true);

  // Hide the hub label when Gurugram rotates behind the globe.
  useFrame(() => {
    const yRot = EARTH_STATE.yaw;
    const cosY = Math.cos(yRot);
    const sinY = Math.sin(yRot);
    const worldZ = -pos.x * sinY + pos.z * cosY;
    setVisible(worldZ > 0.15);
  });
  // Orient the rings so their local +Z axis points along the surface
  // outward normal — makes them lie flat on the sphere at Gurugram.
  const quat = useMemo(() => {
    const normal = pos.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal,
    );
  }, [pos]);

  // Single breathing ring — no staggered stack. Previously three rings
  // read as busy concentric circles; one slow ring reads as a calm
  // beacon.

  return (
    <>
      {/* Hub core — a single bright Ivory dot. No bloom bubble around
          it: the breathing ring is the only secondary element. Cleaner,
          less jewel-like, matches the minimal signal/comet styling. */}
      <group position={pos}>
        <mesh>
          <sphereGeometry args={[0.02, 20, 20]} />
          <meshBasicMaterial color="#F4ECDC" toneMapped={false} />
        </mesh>
        {/* Persistent HUB identity label — same pill styling as the
            business-event label so the two read as a matched system. */}
        {visible && (
          <Html
            position={[0, 0, 0]}
            zIndexRange={[30, 10]}
            style={{
              pointerEvents: "none",
              transform: "translate(-115%, -50%)",
            }}
          >
            <div style={globeLabelStyle(true)}>
              <span style={{ color: "#C8A855" }}>Telesix</span>
              {" · Gurugram"}
            </div>
          </Html>
        )}
      </group>
      {/* Single breathing pulse ring on the tangent plane. */}
      <PulseRing position={pos} orientation={quat} delay={0} />
    </>
  );
}

function Cities() {
  // Persistent gold markers + name pills for every city in the globe's
  // CITIES roster (all 10) — not just the 6 scenario origins — so the
  // globe reads as a dense named network (United Carriers reference)
  // regardless of which scenarios are currently animating. Gurugram
  // stays as the hub anchor.
  return (
    <>
      <GurugramHub />
      {CITIES.map((c) => (
        <CityMarker key={c.name} name={c.name} lat={c.lat} lon={c.lon} />
      ))}
    </>
  );
}

/* =====================================================================
   SIGNAL NETWORK — two-way journeys for each of the six capabilities.

   For every city:
     1. Precompute a great-circle arc to Gurugram, raised above the
        sphere (sin-curve lift so the midpoint hovers highest).
     2. Draw the arc as a faint Royal Gold tube — always visible, hints
        at the network.
     3. Animate a signal particle through a four-phase cycle:
        a. INCOMING  — jewel-tone particle travels from city → Gurugram.
        b. HUB PAUSE — brief moment while the hub "processes".
        c. OUTGOING  — Royal Gold particle travels back from Gurugram
                       → the originating city.
        d. REST      — invisible until the next cycle.

   Capabilities are mapped per the brand doc:
     • CX           → Sapphire   #3D50D0
     • AI           → Amethyst   #6541BB
     • Transactions → Ruby       #9C2A4C
     • Digital      → Gold       #C8A855
     • Trust        → Emerald    #488865
     • Analytics    → Teal Stone #437A8F
===================================================================== */

type CapabilityKey = "cx" | "ai" | "trans" | "digital" | "trust" | "analytics";

const JEWEL: Record<CapabilityKey, THREE.Color> = {
  cx:        new THREE.Color("#3D50D0"), // Contact Centre & CX
  ai:        new THREE.Color("#6541BB"), // Artificial Intelligence
  trans:     new THREE.Color("#9C2A4C"), // Transaction Processing
  digital:   new THREE.Color("#C8A855"), // Digital Transformation
  trust:     new THREE.Color("#488865"), // Trust, Safety & Compliance
  analytics: new THREE.Color("#437A8F"), // Analytics & Intelligence
};
const GOLD_RESPONSE = new THREE.Color("#C8A855");
/* Monochrome white signal — used for the travelling comet heads so the
   signal reads cleanly against the dark globe body without picking up
   per-capability jewel colouring. The ARC itself is still coloured by
   capability to preserve the business-activity read; only the comet
   head/glow/trail go white. */
const WHITE_SIGNAL = new THREE.Color("#FFFFFF");

/** Six illustrative business scenarios — one per capability, each with
 *  a specific origin city, request phrase and delivered-outcome phrase.
 *  The scheduler cycles through these six, and ONLY these six, so the
 *  globe's narrative mirrors the brand's six-capability structure.
 *  All phrases are illustrative simulations, not live transactions. */
const BUSINESS_SCENARIOS: {
  city: string;
  capability: CapabilityKey;
  request: string;
  outcome: string;
}[] = [
  { city: "New York",  capability: "cx",        request: "Customer enquiry",      outcome: "Enquiry resolved"      },
  { city: "London",    capability: "ai",        request: "AI data task",          outcome: "Task completed"        },
  { city: "Dubai",     capability: "trans",     request: "Transaction received",  outcome: "Transaction processed" },
  { city: "Singapore", capability: "digital",   request: "Workflow initiated",    outcome: "Workflow automated"    },
  { city: "Sydney",    capability: "trust",     request: "Compliance review",     outcome: "Review completed"      },
  { city: "Toronto",   capability: "analytics", request: "Business data",         outcome: "Insights delivered"    },
];

const ARC_SURFACE_R = 1.014;     // Where arcs start/end — same plane as cities.
const ARC_MAX_LIFT  = 0.09;      // Reduced so arc peaks stay closer to the
                                  // sphere surface and don't extend above
                                  // the globe into the navbar zone.
// Globe + camera composition — "massive planet anchored right" look.
// GLOBE_OFFSET_X pushes the globe strongly to the right so the start
// state reads as right-biased with bleed, matching the reference. The
// 28° telephoto FOV keeps off-centre perspective distortion mild
// (~8% ellipse stretch at this offset — not the ~18% it would be at
// 40° FOV, where the sphere visibly stretched during the slide).
const GLOBE_OFFSET_X  = 1.5;  // globe world position — strongly right
const CAMERA_OFFSET_X = 0.0;  // camera stays at scene centre
/* Spherical linear interpolation + lift → a raised great-circle arc. */
function arcPoint(srcN: THREE.Vector3, dstN: THREE.Vector3, t: number): THREE.Vector3 {
  const dot = THREE.MathUtils.clamp(srcN.dot(dstN), -1, 1);
  const omega = Math.acos(dot);
  const s = Math.sin(omega);
  const a = s > 1e-5 ? Math.sin((1 - t) * omega) / s : 1 - t;
  const b = s > 1e-5 ? Math.sin(t * omega) / s : t;
  const v = new THREE.Vector3(
    srcN.x * a + dstN.x * b,
    srcN.y * a + dstN.y * b,
    srcN.z * a + dstN.z * b,
  ).normalize();
  const lift = Math.sin(t * Math.PI) * ARC_MAX_LIFT;
  return v.multiplyScalar(ARC_SURFACE_R + lift);
}

function ArcPath({
  srcN,
  dstN,
}: {
  srcN: THREE.Vector3;
  dstN: THREE.Vector3;
}) {
  const geometry = useMemo(() => {
    const segments = 64;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      points.push(arcPoint(srcN, dstN, i / segments));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, segments, 0.002, 8, false);
  }, [srcN, dstN]);

  return (
    <mesh geometry={geometry}>
      {/* Additive blend restored on arcs — they're thin tubes so there's
          no flood risk; gives the glowing filament look from the earlier
          commit. The atmosphere shells stay on normal alpha. */}
      <meshBasicMaterial
        color="#C8A855"
        transparent
        opacity={0.4}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/* =====================================================================
   BUSINESS EVENT SYSTEM
   ---------------------------------------------------------------------
   Replaces the "10 signals forever cycling" pattern with a structured
   scheduler:

     • ONE primary event at a time, with a visible label floating near
       the origin city ("Customer enquiry · New York"), a bright arc and
       a jewel-coloured signal that travels to Gurugram, pauses, then
       returns as a Royal Gold response ("Query resolved").
     • TWO secondary events at any given moment — same arc + signal but
       dimmer and label-less, so there's background activity without
       overwhelming the frame.

   Primary event duration: EVENT_DURATION_S seconds. On completion the
   scheduler advances `primaryIndex` and the next city/capability takes
   the spotlight.
===================================================================== */

const EVENT_DURATION_S = 7.0;
const SECONDARY_COUNT  = 2;

type EventLink = {
  name: string;
  srcN: THREE.Vector3;
  dstN: THREE.Vector3;
  capability: CapabilityKey;
  labels: { request: string; outcome: string };
};

function buildEventLinks(dstN: THREE.Vector3): EventLink[] {
  // Exactly 6 scenarios, in order — mirrors the brand's six capabilities.
  return BUSINESS_SCENARIOS.map((s) => {
    const c = CITIES.find((x) => x.name === s.city);
    const lat = c?.lat ?? 0;
    const lon = c?.lon ?? 0;
    return {
      name: s.city,
      srcN: latLonToVec3(lat, lon, 1).normalize(),
      dstN,
      capability: s.capability,
      labels: { request: s.request, outcome: s.outcome },
    };
  });
}

/* --- Primary event: highlighted city + bright arc + labelled signal.
       Phase breakdown of one cycle (0 → 1):
         0.00 → 0.45  INCOMING — signal travels to hub, label = request.
         0.45 → 0.55  HUB      — signal pauses at hub (hidden).
         0.55 → 1.00  OUTGOING — gold response returns, label = outcome.
--- */
const PRIMARY_TRAIL_LEN = 7;
const PRIMARY_TRAIL_STEP = 0.012;

function PrimaryEvent({ link }: { link: EventLink }) {
  const group = useRef<THREE.Group>(null);
  const coreMat = useRef<THREE.MeshBasicMaterial>(null);
  const arcMatRef = useRef<THREE.ShaderMaterial>(null);
  const [phase, setPhase] = useState<"in" | "hub" | "out">("in");
  const [labelVisible, setLabelVisible] = useState(true);
  const startTime = useRef<number | null>(null);
  // Comet trail segments — follow the head along the arc with decreasing
  // size and opacity. Material refs so we can repaint them when phase
  // flips (jewel on the way in, gold on the way out).
  const trailMeshRefs = useRef<Array<THREE.Mesh | null>>(
    Array(PRIMARY_TRAIL_LEN).fill(null),
  );
  const trailMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>(
    Array(PRIMARY_TRAIL_LEN).fill(null),
  );

  const cityPos = useMemo(
    () => link.srcN.clone().multiplyScalar(ARC_SURFACE_R),
    [link.srcN],
  );

  const arcGeometry = useMemo(() => {
    const segments = 64;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      pts.push(arcPoint(link.srcN, link.dstN, i / segments));
    }
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      segments,
      0.0028,
      8,
      false,
    );
  }, [link.srcN, link.dstN]);

  // Monochrome arc — Royal Gold on both IN and OUT so no primary event
  // ever paints a ruby / amethyst / sapphire arc. The capability still
  // drives the atmosphere accent and the per-city label text colour;
  // the arc itself stays one brand colour.
  const arcUniforms = useMemo(
    () => ({
      uColor:   { value: GOLD_RESPONSE.clone() },
      uOpacity: { value: 0.7 },
      uStartT:  { value: 0 },
      uEndT:    { value: 0 },
    }),
    [],
  );

  // Hide the label when the origin city rotates to the rear hemisphere.
  useFrame(() => {
    const yRot = EARTH_STATE.yaw;
    const cosY = Math.cos(yRot);
    const sinY = Math.sin(yRot);
    const worldZ = -cityPos.x * sinY + cityPos.z * cosY;
    setLabelVisible(worldZ > 0.1);
  });

  useFrame((state) => {
    if (startTime.current === null) startTime.current = state.clock.elapsedTime;
    const u = Math.min(
      1,
      (state.clock.elapsedTime - startTime.current) / EVENT_DURATION_S,
    );

    let t = 0;
    let visible = true;
    let nextPhase: typeof phase = "in";
    let arcStartT = 0;
    let arcEndT   = 0;
    let arcFade   = 1; // multiplier on the arc's base opacity

    if (u < 0.45) {
      // IN — arc draws progressively from the origin city toward the hub,
      // comet riding the leading edge.
      t = u / 0.45;
      nextPhase = "in";
      arcStartT = 0;
      arcEndT   = t;
    } else if (u < 0.55) {
      // HUB — comet hidden; the full arc stays visible but fades out so
      // there's no pop when the OUT phase redraws from the hub side.
      visible = false;
      nextPhase = "hub";
      arcStartT = 0;
      arcEndT   = 1;
      arcFade   = 1 - (u - 0.45) / 0.1;
    } else {
      // OUT — gold response. Arc re-draws from the hub side back toward
      // the city; comet is at the leading (city-ward) edge.
      t = 1 - (u - 0.55) / 0.45;
      nextPhase = "out";
      arcStartT = t;
      arcEndT   = 1;
    }

    setPhase((p) => (p !== nextPhase ? nextPhase : p));

    if (arcMatRef.current) {
      const uni = arcMatRef.current.uniforms;
      uni.uStartT.value = arcStartT;
      uni.uEndT.value   = arcEndT;
      uni.uOpacity.value = 0.7 * arcFade;
      // uColor stays GOLD_RESPONSE throughout — no per-phase swap.
    }

    if (!group.current) return;
    group.current.visible = visible;
    // Comet head/trail stay white across both IN and OUT phases — the
    // arc beneath still swaps jewel→gold to signal the response, so
    // the semantic colour cue is preserved without colouring the point.
    const trailColour = WHITE_SIGNAL;
    if (visible) {
      const p = arcPoint(link.srcN, link.dstN, t);
      group.current.position.copy(p);
      if (coreMat.current) coreMat.current.color.copy(trailColour);
    }
    // Trail segments lag behind the head. Direction flips between in/out
    // phases so the trail always drags BEHIND the travelling head.
    const dir = nextPhase === "out" ? +1 : -1;
    for (let i = 0; i < PRIMARY_TRAIL_LEN; i++) {
      const mesh = trailMeshRefs.current[i];
      const mat = trailMatRefs.current[i];
      if (!mesh) continue;
      const trailT = t + dir * PRIMARY_TRAIL_STEP * (i + 1);
      if (visible && trailT > 0 && trailT < 1) {
        mesh.visible = true;
        mesh.position.copy(arcPoint(link.srcN, link.dstN, trailT));
        if (mat) mat.color.copy(trailColour);
      } else {
        mesh.visible = false;
      }
    }
  });

  // Reset startTime when link changes (new primary event begins).
  useEffect(() => {
    startTime.current = null;
    setPhase("in");
  }, [link.name]);

  return (
    <>
      {/* No origin-city dot. Only the label anchors to the origin
          geometry; the travelling comet is the sole visual at the city. */}
      <group position={cityPos}>
        {labelVisible && (
          <Html
            position={[0, 0.055, 0]}
            center
            zIndexRange={[20, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div style={globeLabelStyle(false)}>
              <span style={{ color: "#C8A855" }}>{link.name}</span>
              {" · "}
              {phase === "out" ? link.labels.outcome : link.labels.request}
            </div>
          </Html>
        )}
      </group>

      {/* Primary route arc — animated. The tube geometry is static; the
          shader clips it live via uStartT/uEndT so the arc "draws" from
          the origin to the destination each phase. Capability colour
          during IN, Royal Gold during OUT. */}
      <mesh>
        <primitive attach="geometry" object={arcGeometry} />
        <shaderMaterial
          ref={arcMatRef}
          vertexShader={ARC_VERT}
          fragmentShader={ARC_FRAG}
          uniforms={arcUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Travelling comet head — bright white core + soft white glow.
          Kept small so the signal still reads as a pin even at the
          Gurugram close-up zoom. */}
      <group ref={group} visible={false}>
        <mesh>
          <sphereGeometry args={[0.007, 16, 16]} />
          <meshBasicMaterial ref={coreMat} color={WHITE_SIGNAL} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.014, 16, 16]} />
          <meshBasicMaterial
            color={WHITE_SIGNAL}
            transparent
            opacity={0.2}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Comet trail — thin white dots trailing the head, falling off
          in both size and opacity. Base radius 0.004 so the trail stays
          hair-thin even when the camera zooms in on Gurugram. */}
      {Array.from({ length: PRIMARY_TRAIL_LEN }).map((_, i) => {
        const falloff = 1 - i / PRIMARY_TRAIL_LEN;
        return (
          <mesh
            key={`trail-${i}`}
            ref={(el) => {
              trailMeshRefs.current[i] = el;
            }}
            visible={false}
          >
            <sphereGeometry args={[0.004 * falloff, 10, 10]} />
            <meshBasicMaterial
              ref={(el) => {
                trailMatRefs.current[i] = el;
              }}
              color={WHITE_SIGNAL}
              transparent
              opacity={0.45 * falloff}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </>
  );
}

/* --- Secondary events: dimmer arc + silent signal travelling one way
       (city → hub) only. No labels, no city highlight. --- */
function SecondaryEvent({
  link,
  cycleOffset,
}: {
  link: EventLink;
  cycleOffset: number;
}) {
  const group = useRef<THREE.Group>(null);
  const arcMatRef = useRef<THREE.ShaderMaterial>(null);

  const arcGeometry = useMemo(() => {
    const segments = 48;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      pts.push(arcPoint(link.srcN, link.dstN, i / segments));
    }
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      segments,
      0.0014,
      6,
      false,
    );
  }, [link.srcN, link.dstN]);

  const arcUniforms = useMemo(
    () => ({
      uColor:   { value: new THREE.Color("#C8A855") }, // Royal Gold
      uOpacity: { value: 0.2 },
      uStartT:  { value: 0 },
      uEndT:    { value: 0 },
    }),
    [],
  );

  useFrame((state) => {
    const u = ((state.clock.elapsedTime + cycleOffset) % 5) / 5;
    const t = u;
    const visible = u <= 0.95;

    // Arc animates: draws from city toward hub as the comet travels,
    // then fades across the final 10% of the cycle before restart.
    if (arcMatRef.current) {
      const uni = arcMatRef.current.uniforms;
      uni.uStartT.value = 0;
      uni.uEndT.value   = Math.min(1, t);
      // Fade out over the last 10% (u ∈ [0.85, 0.95]) so the arc doesn't
      // snap off at cycle end.
      const fade = u < 0.85 ? 1 : Math.max(0, 1 - (u - 0.85) / 0.1);
      uni.uOpacity.value = 0.2 * fade;
    }

    if (!group.current) return;
    group.current.visible = visible;
    if (visible) {
      const p = arcPoint(link.srcN, link.dstN, t);
      group.current.position.copy(p);
    }
  });

  return (
    <>
      <mesh>
        <primitive attach="geometry" object={arcGeometry} />
        <shaderMaterial
          ref={arcMatRef}
          vertexShader={ARC_VERT}
          fragmentShader={ARC_FRAG}
          uniforms={arcUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <group ref={group} visible={false}>
        <mesh>
          <sphereGeometry args={[0.009, 10, 10]} />
          <meshBasicMaterial color={WHITE_SIGNAL} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}

function SignalNetwork() {
  const dstN = useMemo(
    () => latLonToVec3(GURUGRAM.lat, GURUGRAM.lon, 1).normalize(),
    [],
  );
  const links = useMemo(() => buildEventLinks(dstN), [dstN]);

  /* Scheduler — advance the primary event every EVENT_DURATION_S.
     Start at index 2 (Dubai) so the first scheduler tick produces a
     VISIBLE yaw sweep from INITIAL_YAW (-30°) toward the Dubai/Gurugram
     midpoint (~-69°). Starting at index 0 (New York) landed the first
     target ~6° from INITIAL_YAW — imperceptible — so the globe looked
     frozen for the first 7s until the scheduler advanced. */
  const [primaryIndex, setPrimaryIndex] = useState(2);
  useEffect(() => {
    const id = setInterval(() => {
      setPrimaryIndex((i) => (i + 1) % links.length);
    }, EVENT_DURATION_S * 1000);
    return () => clearInterval(id);
  }, [links.length]);

  const primary = links[primaryIndex];

  /* When the primary event changes, publish the active capability colour
     + city/activity to the shared singletons so the atmosphere + clock
     widget stay in sync with the business narrative. */
  useEffect(() => {
    ATMOSPHERE_STATE.targetAccent.copy(JEWEL[primary.capability]);
    const srcCity = CITIES.find((c) => c.name === primary.name);
    if (srcCity) {
      ACTIVE_SCENARIO.cityName = primary.name;
      ACTIVE_SCENARIO.cityLat = srcCity.lat;
      ACTIVE_SCENARIO.cityLon = srcCity.lon;
    }
    ACTIVE_SCENARIO.capabilityKey = primary.capability;
    ACTIVE_SCENARIO.request = primary.labels.request;
    ACTIVE_SCENARIO.outcome = primary.labels.outcome;
    ACTIVE_SCENARIO.utcOffsetHoursFromNY =
      CITY_UTC_OFFSET_FROM_NY[primary.name] ?? 0;
    // Compute a target yaw that keeps BOTH the active city and Gurugram
    // comfortably on the front hemisphere — midpoint of their longitudes,
    // biased toward Gurugram (hub stays dominant).
    const srcC = CITIES.find((c) => c.name === primary.name);
    if (srcC) {
      // Shortest-arc midpoint longitude between city and Gurugram.
      let dLon = GURUGRAM.lon - srcC.lon;
      if (dLon > 180) dLon -= 360;
      if (dLon < -180) dLon += 360;
      const midLon = srcC.lon + dLon * 0.65; // 65% biased toward hub
      EARTH_STATE.targetYaw = -(midLon * Math.PI) / 180;
    }
  }, [primary]);

  /* Pick two secondaries that aren't the primary. Rotate over time
     by using primaryIndex as the seed so they change with the primary. */
  const secondaries = useMemo(() => {
    const picks: { link: EventLink; cycleOffset: number }[] = [];
    for (let k = 1; k <= SECONDARY_COUNT; k++) {
      const li = (primaryIndex + k * 3) % links.length;
      picks.push({ link: links[li], cycleOffset: k * 1.7 });
    }
    return picks;
  }, [links, primaryIndex]);

  return (
    <>
      <PrimaryEvent key={primary.name} link={primary} />
      {secondaries.map((s) => (
        <SecondaryEvent
          key={`sec-${s.link.name}`}
          link={s.link}
          cycleOffset={s.cycleOffset}
        />
      ))}
    </>
  );
}

/* =====================================================================
   ATMOSPHERE — Fresnel gold halo rendered on a slightly larger BackSide
   sphere with additive blending. Normals perpendicular to the view
   direction glow strongest (= at the sphere's limb), fading to nothing
   at the centre. Pure shader math, no textures.
===================================================================== */
/**
 * Corrected Fresnel atmosphere, rendered on the FRONT side of a shell
 * just outside the ocean sphere. Normal alpha blending — never additive
 * — so colour cannot accumulate into a white-out at the centre.
 *
 *   • Front-side shell → fresnel == 0 at the centre (normal faces camera)
 *                        fresnel == 1 at the limb   (normal ⟂ camera)
 *   • Normal blending   → alpha is the only visibility control
 *   • Alpha clamped     → max visibility is capped at uAlpha
 *
 * Vertical blend (Sapphire → Gold) is driven by the LOCAL normal.y so
 * the gradient stays attached to the geometry regardless of camera.
 */
const ATMOSPHERE_VERT = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalNormal;
  void main() {
    vLocalNormal = normalize(normal);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPosition = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

/**
 * Inner atmospheric shell — ADDITIVE-blended.
 *
 *   Why additive: pure brand HEX rendered with normal alpha can never
 *   render BRIGHTER than its own HEX; opacity only attenuates toward the
 *   background. To make Royal Gold look RADIANT and Sapphire look
 *   LUMINOUS without introducing a lighter HEX variant, we add the brand
 *   colour on top of the already-rendered dark surface. The resulting
 *   pixel keeps the brand hue but gains energy from the background it
 *   sits on — so e.g. #C8A855 over Espresso reads as a bright,
 *   high-intensity gold without ever being multiplied or recoloured.
 *
 *   Fresnel modulation keeps the additive contribution concentrated at
 *   the rim and fading toward the centre, so the central ocean surface
 *   stays dark — no overexposed white sphere.
 */
const ATMOSPHERE_FRAG = /* glsl */ `
  uniform vec3 uGoldColor;
  uniform vec3 uSapphireColor;
  uniform vec3 uAmethystColor;
  uniform vec3 uRubyColor;
  uniform vec3 uAccentColor;
  uniform float uAccentMix;
  uniform float uAlpha;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalNormal;
  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    // Front-face Fresnel: 0 at centre (facing viewer), 1 at limb.
    float facing = clamp(dot(N, V), 0.0, 1.0);
    // Wide term concentrated close to the silhouette — pow 3.2 (not 1.1)
    // means the body stays dark and only the outer ~25% of each pixel's
    // distance from centre gets atmospheric contribution. This is what
    // keeps the globe body reading as near-black like the reference
    // instead of a gold-washed sphere.
    float wide = pow(1.0 - facing, 3.2);
    // Narrow rim intensification — high power concentrates energy at
    // the silhouette for the radiant circumference.
    float rim  = pow(1.0 - facing, 4.5);
    // Combined intensity: tight fill + bright edge. Both contributions
    // now fall off quickly away from the limb, so the sphere interior
    // receives almost no additive colour.
    float intensity = clamp(wide * 0.45 + rim * 1.30, 0.0, 1.0);

    // Primary vertical palette — Sapphire → Ruby → Royal Gold going from
    // south to north. Gold still dominates the sphere; Ruby carries a
    // warm transition band between the bottom Sapphire and the upper
    // Gold anchor, and Sapphire stays limited to the south pole.
    float vertical = smoothstep(-0.95, -0.15, vLocalNormal.y);
    vec3 col = uSapphireColor;
    col = mix(col, uRubyColor, smoothstep(0.08, 0.5, vertical));
    col = mix(col, uGoldColor, smoothstep(0.55, 0.9, vertical));

    // Subtle Amethyst at the equator — a soft transition between the
    // two anchors, capped low so the globe never reads rainbow.
    float equator = 1.0 - abs(vLocalNormal.y);
    col = mix(col, uAmethystColor, pow(equator, 2.5) * 0.22);

    // Active-capability accent (Ruby / Emerald / Teal when their
    // capability drives the current event). Small controlled wash.
    col = mix(col, uAccentColor, uAccentMix);

    // Additive output: contribution = col * (intensity * uAlpha) added
    // on top of the existing framebuffer pixel. Colour stays pure brand
    // HEX; intensity determines how much energy is added.
    gl_FragColor = vec4(col, intensity * uAlpha);
  }
`;

/**
 * External halo shell — BackSide, additive, soft wide Fresnel.
 *
 *   Lives at r≈1.14, so its silhouette extends BEYOND the main globe,
 *   producing the subtle outer atmospheric scattering seen in the
 *   reference. BackSide + abs(dot) means the halo is brightest at the
 *   shell's own silhouette, which from the camera's viewpoint reads as
 *   a ring immediately outside the globe, fading smoothly into the
 *   surrounding Espresso body gradient.
 */
const HALO_FRAG = /* glsl */ `
  uniform vec3 uGoldColor;
  uniform vec3 uSapphireColor;
  uniform float uAlpha;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalNormal;
  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    float facing = abs(dot(N, V));
    // Very wide, soft falloff — power 2.4 for a gentle outer gradient.
    float halo = pow(1.0 - facing, 2.4);

    // Match the main shell's vertical palette so the halo reads as an
    // extension of the globe atmosphere, not a separate ring.
    float vertical = smoothstep(-0.9, 0.9, vLocalNormal.y);
    vec3 col = mix(uSapphireColor, uGoldColor, vertical);

    gl_FragColor = vec4(col, halo * uAlpha);
  }
`;

function Atmosphere() {
  // Both shells share Gold/Sapphire/Amethyst anchors — all pure brand
  // HEX, never multiplied. Ruby/Emerald/Teal reach the atmosphere only
  // via the dynamic uAccentColor driven by the active capability, which
  // satisfies "controlled transitions and capability signals" from the
  // brief without ever painting all six colours simultaneously.
  // Amethyst → Gold palette — the two headline logo colours blended
  // vertically. Deep plum at the south, amethyst mid-band, Royal Gold
  // at the north. The shader's "sapphire/ruby/gold" anchor slots are
  // reused but loaded with purple/gold values instead of the full
  // six-jewel gradient, so the globe reads cohesive instead of
  // three-tone. The other brand jewels (Ruby/Emerald/Teal) still reach
  // the atmosphere via the dynamic uAccentColor driven by the active
  // capability event, so the palette widens on signal without ever
  // painting all six colours in one static frame.
  // Richer palette — pushed saturation on both ends of the gradient:
  //   • Gold at the top shifts brighter / more honey-toned.
  //   • Amethyst at the bottom goes deeper and more vivid.
  //   • Mid-band amethyst brightened so the equator wash reads as a
  //     true jewel colour, not a wash of murk.
  //   • Inner-shell alpha pushed to full so the rim really sings.
  const innerUniforms = useMemo(
    () => ({
      uGoldColor:     { value: new THREE.Color("#E5B967") }, // Honey Gold      (top)
      uSapphireColor: { value: new THREE.Color("#3A1C8A") }, // Deeper amethyst (bottom)
      uAmethystColor: { value: new THREE.Color("#7A4EDD") }, // Brighter amethyst (equator)
      uRubyColor:     { value: new THREE.Color("#6B3FCC") }, // Rich mid amethyst
      uAccentColor:   { value: new THREE.Color("#E5B967") }, // dynamic — starts gold
      uAccentMix:     { value: 0.10 },
      uAlpha:         { value: 1.0 },
    }),
    [],
  );
  const haloUniforms = useMemo(
    () => ({
      uGoldColor:     { value: new THREE.Color("#E5B967") }, // gold scatter at top
      uSapphireColor: { value: new THREE.Color("#3A1C8A") }, // deep amethyst scatter at bottom
      // Halo alpha boosted slightly for a richer outer scatter — still
      // low enough to read as atmosphere, not a second sphere.
      uAlpha:         { value: 0.35 },
    }),
    [],
  );

  // Per-frame soft lerp of uAccentColor toward the active capability's
  // colour. 0.015 per frame (~1s settle) — a gentle wash, not a flash.
  useFrame(() => {
    innerUniforms.uAccentColor.value.lerp(ATMOSPHERE_STATE.targetAccent, 0.015);
  });

  return (
    <>
      {/* Inner atmospheric shell — ADDITIVE over the opaque ocean. Pure
          brand HEX, Fresnel-modulated intensity. The dark ocean behind
          is only brightened where Fresnel is non-zero (i.e. toward the
          limb), so the centre stays deep and brightness concentrates
          around the circumference. renderOrder 1 guarantees it paints
          after the ocean / continents. */}
      <mesh renderOrder={1}>
        <sphereGeometry args={[1.005, 128, 128]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERT}
          fragmentShader={ATMOSPHERE_FRAG}
          uniforms={innerUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          side={THREE.FrontSide}
          toneMapped={false}
        />
      </mesh>
      {/* External scattering halo — BackSide shell at r≈1.14. Low alpha
          cap (0.28) so the outer glow stays soft and fades naturally
          into the Espresso body gradient. renderOrder 0 keeps it below
          the inner shell so the halo never overpaints the rim. */}
      <mesh renderOrder={0}>
        <sphereGeometry args={[1.14, 96, 96]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERT}
          fragmentShader={HALO_FRAG}
          uniforms={haloUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

/* ---------------------------------------------------------------------
   Ocean sphere + continents group. The continents share the ocean's
   Y-axis drift so landmasses stay planted on the globe.
--------------------------------------------------------------------- */
/**
 * Target yaw that brings Gurugram (lat 12.97°N, lon 77.59°E) onto the
 * camera-facing +Z axis. Derived once: atan2(-x, z) of Gurugram's unit
 * vector ≈ -1.356 rad (≈ -77.7°). The push-in lerps the globe's Y rotation
 * to this value as the scroll advances.
 */
const GURUGRAM_TARGET_YAW = -1.356;

/* Push-in happens over this scroll range: before 0.43 the globe idles
   freely, after 0.95 everything is fully locked on Gurugram. */
const PUSH_IN_START = 0.15;
// Push-in completes well before the Hero's end so the globe has fully
// settled (pins released) BEFORE the next section slides over the top.
// With Hero = 320vh and next section marginTop = -100vh, the slide-over
// starts at scroll 220vh. PUSH_IN_END = 0.55 puts pin release at 176vh —
// comfortably before the slide-over begins.
const PUSH_IN_END   = 0.55;

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** Initial yaw so the viewer first sees Europe/Africa/Middle East/India
 *  with Gurugram just right of centre. Longitude 30°E ≈ Egypt/Turkey is
 *  framed on the +Z axis, Gurugram (77°E) sits ~47° to the right. */
const INITIAL_YAW = -(30 * Math.PI) / 180; // ≈ -0.52 rad

function Earth({ scrollRef, showCities = true, showArcs = true }: { scrollRef: React.RefObject<number>; showCities?: boolean; showArcs?: boolean }) {
  const globeRef = useRef<THREE.Group>(null);
  // Snapshot of rotation.y at the instant we cross into push-in phase,
  // so the lerp starts from wherever idle rotation happened to be.
  const rotSnapshot = useRef<number | null>(null);
  const initialised = useRef(false);

  /* Deferred-mount for heavy sub-components. Cities (Hub + pulse rings +
     10 markers) and SignalNetwork (6 arcs + comet geometry + per-event
     state) each trigger a chunk of useMemo + shader compile on first
     mount. Rendering just the sphere + continent dots first means the
     globe is visible within ~1 frame; cities and arcs fade in after a
     short delay (post first paint) so they don't block the initial
     reveal. */
  const [heavyMounted, setHeavyMounted] = useState(false);
  useEffect(() => {
    // Wait one rAF so the sphere + continents definitely paint first,
    // then mount the heavier scene elements.
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setHeavyMounted(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useFrame((_, delta) => {
    if (!globeRef.current) return;
    // Apply the initial yaw ONCE on first frame.
    if (!initialised.current) {
      globeRef.current.rotation.y = INITIAL_YAW;
      initialised.current = true;
    }
    // Publish yaw so label-visibility components can compute each city's
    // world-space hemisphere without ref-plumbing.
    EARTH_STATE.yaw = globeRef.current.rotation.y;
    const scroll = scrollRef.current ?? 0;

    if (scroll < PUSH_IN_START) {
      // Smooth orientation toward whatever the scheduler has set as the
      // active-scenario target yaw. Slow lerp (0.01/frame ≈ ~1.5s to
      // settle) → the globe DELIBERATELY rotates to each new active
      // city, not a continuous spin.
      const cur = globeRef.current.rotation.y;
      let target = EARTH_STATE.targetYaw;
      // Shortest-angular-path lerp.
      let d = (target - cur) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      globeRef.current.rotation.y = cur + d * 0.015;
      rotSnapshot.current = null;
      return;
    }

    // Push-in phase — lerp rotation from the snapshot to the Gurugram
    // target along the shortest angular path.
    if (rotSnapshot.current === null) {
      rotSnapshot.current = globeRef.current.rotation.y;
    }
    const u = smoothstep((scroll - PUSH_IN_START) / (PUSH_IN_END - PUSH_IN_START));
    const start = rotSnapshot.current;
    // Shortest-path delta in (-π, π].
    let dyaw = (GURUGRAM_TARGET_YAW - start) % (Math.PI * 2);
    if (dyaw > Math.PI) dyaw -= Math.PI * 2;
    if (dyaw < -Math.PI) dyaw += Math.PI * 2;
    globeRef.current.rotation.y = start + dyaw * u;
  });

  return (
    <group ref={globeRef}>
      {/* Ocean — near-black body with a whisper of amethyst, so the
          globe reads as a dark sphere (like the reference) and the
          white continent dots pop against it. The directional lights
          are kept low so this dark base is never painted bright — all
          the luminance comes from the rim atmosphere, not the body.
          Depth write ON so rear-hemisphere particles are correctly
          occluded. */}
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial
          color="#08050E"
          metalness={0}
          roughness={1}
        />
      </mesh>
      <ContinentParticles />
      {heavyMounted && showCities && <Cities />}
      {heavyMounted && showArcs && <SignalNetwork />}
    </group>
  );
}

/* =====================================================================
   CAMERA RIG — cinematic push-in. As scroll advances past PUSH_IN_START
   the camera dollies from the overview distance (z = 3.2) toward a
   close-up on the hub (z = 1.75), with a slight upward tilt that lifts
   the lookAt target so Gurugram's 28°N latitude ends up near the vertical
   centre of the frame.
===================================================================== */
function CameraRig({ scrollRef }: { scrollRef: React.RefObject<number> }) {
  const { camera } = useThree();
  // Cinematic scroll animation:
  //   • startPos — camera at scene centre, looking at origin. The globe
  //     (which lives at x = GLOBE_OFFSET_X) therefore appears on the
  //     right half of the viewport — the "massive planet anchored
  //     right" hero composition.
  //   • endPos — camera slid right to align with the globe's x and
  //     pulled in to z=3.0 (scaled for the narrower 28° FOV).
  //   • lookAt — lerps from (0, 0, 0) to (GLOBE_OFFSET_X, 0.45, 0).
  //     The y lift tilts the camera up during the close-up, pushing
  //     the globe DOWN in the frame so the top of the sphere stays
  //     clear of the navbar.
  // Camera Zs scaled up ~1.4× to compensate for the narrower 28° FOV
  // (was 40°), so the sphere renders at the same apparent size.
  const startPos = useMemo(() => new THREE.Vector3(CAMERA_OFFSET_X, 0,     3.6), []);
  const endPos   = useMemo(() => new THREE.Vector3(GLOBE_OFFSET_X,  0.25,  3.0), []);
  const startLookAt = useMemo(() => new THREE.Vector3(CAMERA_OFFSET_X, 0,    0), []);
  const endLookAt   = useMemo(() => new THREE.Vector3(GLOBE_OFFSET_X,  0.45, 0), []);
  const lookAt   = useRef(new THREE.Vector3(0, 0, 0));
  const working  = useRef(new THREE.Vector3());
  // Smoothed cursor position for the parallax offset.
  const smoothCursor = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    const scroll = scrollRef.current ?? 0;
    const u = smoothstep((scroll - PUSH_IN_START) / (PUSH_IN_END - PUSH_IN_START));
    // Publish push-in progress so other components (hub pulse ring,
    // etc.) can fade based on close-up state.
    SCROLL_STATE.pushIn = u;
    // Base path: overview → Gurugram close-up.
    working.current.lerpVectors(startPos, endPos, u);

    const idleWeight = 1.0 - u;

    // Cursor parallax — R3F exposes a normalized mouse (-1..1). Smooth
    // it toward the target and offset the camera modestly. Fades out
    // during push-in so the close-up stays rock-steady.
    smoothCursor.current.x += (state.mouse.x - smoothCursor.current.x) * 0.06;
    smoothCursor.current.y += (state.mouse.y - smoothCursor.current.y) * 0.06;
    working.current.x += smoothCursor.current.x * 0.15 * idleWeight;
    working.current.y += smoothCursor.current.y * 0.1  * idleWeight;

    camera.position.copy(working.current);
    // LookAt animates from scene centre to globe centre so the globe
    // visually slides leftward into the frame as scroll progresses.
    lookAt.current.lerpVectors(startLookAt, endLookAt, u);
    camera.lookAt(lookAt.current);
  });

  return null;
}

/* ---------------------------------------------------------------------
   Lighting rig — Sand Dune ambient fill, Ivory key, Royal Gold rim.
--------------------------------------------------------------------- */
function LightingRig() {
  return (
    <>
      {/* Minimal rig — the body stays DARK (reference look). The rim
          atmosphere shader and the continent-dot particles do all the
          visible work; the directional lights are just whispers so the
          sphere reads as volumetric (very faint terminator) instead of
          a flat silhouette.
          1. Low ambient — stops the shadow side from going pitch black.
          2. Whisper-key warm light — just enough to suggest a sun
             direction without painting the body gold.
          3. Whisper-fill cool light — adds a faint amethyst edge on
             the opposite side so the shadow terminator has colour. */}
      <ambientLight intensity={0.08} color="#F4ECDC" />
      <directionalLight
        position={[-3, 2, 2.5]}
        intensity={0.35}
        color="#E8C882"
      />
      <directionalLight
        position={[3, -1, -1]}
        intensity={0.20}
        color="#6541BB"
      />
    </>
  );
}

/* ---------------------------------------------------------------------
   Globe3D — public entry. Scroll props are accepted for drop-in API
   parity with the old <DottedGlobe />; later stages will wire them to
   the camera.
--------------------------------------------------------------------- */
type Globe3DProps = {
  scrollRef?: React.RefObject<HTMLElement | null>;
  scrollYProgress?: MotionValue<number>;
  /** Override the world-space x-offset of the globe. Defaults to the
   *  Hero's right-biased GLOBE_OFFSET_X. Pass 0 to render the globe
   *  centred in its container (used by the Industries background). */
  offsetX?: number;
  /** Hide the city markers + Gurugram hub + name pills. Defaults to
   *  true (Hero behaviour). Pass false for a plain globe backdrop. */
  showCities?: boolean;
  /** Hide the signal arc network. Defaults to true. */
  showArcs?: boolean;
};

export default function Globe3D({ scrollYProgress, offsetX, showCities = true, showArcs = true }: Globe3DProps) {
  const globeX = offsetX ?? GLOBE_OFFSET_X;
  /* Bridge Framer Motion's scroll MotionValue into a plain ref that the
     Three.js useFrame loop can poll each tick. Updating a ref doesn't
     re-render the Canvas, so the render loop stays cheap. */
  const scrollRef = useRef(0);
  useEffect(() => {
    if (!scrollYProgress) return;
    scrollRef.current = scrollYProgress.get();
    const unsub = scrollYProgress.on("change", (v) => {
      scrollRef.current = v;
    });
    return unsub;
  }, [scrollYProgress]);

  return (
    // Canvas fills the Hero section. NO fixed-size container, NO CSS
    // clip box — arcs, comets, halo and close-up camera pushes all have
    // the whole viewport to render into. The "globe on the right" look
    // is achieved by translating the globe scene in world space
    // (GLOBE_OFFSET_X), not by cropping a DOM box.
    <div className="absolute inset-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 28, near: 0.1, far: 100 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          premultipliedAlpha: false,
          // Tone mapping disabled on the renderer AND every material
          // sets `toneMapped={false}` — avoids double tone mapping and
          // keeps brand colours at literal values.
          toneMapping: THREE.NoToneMapping,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0); // transparent clear
        }}
        style={{ background: "transparent" }}
      >
        {/* Starfield — scattered white points behind the globe. Radius
            far enough that camera push-in doesn't fly through them. */}
        <Stars radius={60} depth={30} count={900} factor={3} fade speed={0.5} />
        <LightingRig />
        {/* Globe scene translated to the right of world origin so it
            appears off-centre toward the viewport's right side (with
            the hero headline text on the left) — no DOM box required. */}
        <group position={[globeX, 0, 0]}>
          <DeferredAtmosphere />
          <Earth scrollRef={scrollRef} showCities={showCities} showArcs={showArcs} />
        </group>
        <CameraRig scrollRef={scrollRef} />
        <ReadySignaller />
      </Canvas>
    </div>
  );
}

/* ReadySignaller — sits inside the Canvas and uses useFrame to count
   actual rendered frames. After the 3rd frame paints (scene mounted +
   geometry uploaded + lighting applied) it fires `telesix:globe-ready`.
   This is what the Preloader waits on before dismissing. */
/* DeferredAtmosphere — the Atmosphere's two shader materials take the
   longest to compile on first mount in dev. Deferring them until after
   the first frame paints means ReadySignaller can fire immediately,
   preloader can dismiss immediately, and the atmosphere glow fades in
   over the next few frames. */
function DeferredAtmosphere() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setShow(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);
  if (!show) return null;
  return <Atmosphere />;
}

function ReadySignaller() {
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    if (typeof window !== "undefined") {
      (window as unknown as { __globeReady?: boolean }).__globeReady = true;
      window.dispatchEvent(new CustomEvent("telesix:globe-ready"));
    }
  });
  return null;
}
