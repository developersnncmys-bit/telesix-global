"use client";

import { useMemo } from "react";
import { isLand } from "@/lib/landmask";

export default function WorldMapBackground({
  className = "",
  dotOpacity = 0.05,
  dotRadius = 0.7,
  dotFill = "#6ed3ff",
}: {
  className?: string;
  dotOpacity?: number;
  dotRadius?: number;
  dotFill?: string;
}) {
  const dots = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    const stepLat = 8;
    const stepLon = 8;
    for (let lat = -60; lat <= 80; lat += stepLat) {
      for (let lon = -175; lon <= 180; lon += stepLon) {
        if (isLand(lat, lon)) {
          const x = ((lon + 180) / 360) * 1000;
          const y = ((90 - lat) / 180) * 500;
          out.push({ x, y });
        }
      }
    }
    return out;
  }, []);

  return (
    <svg
      viewBox="0 0 1000 500"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden
    >
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={dotRadius} fill={dotFill} opacity={dotOpacity} />
      ))}
    </svg>
  );
}
