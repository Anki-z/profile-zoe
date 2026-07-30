"use client";

import { motion, useReducedMotion } from "motion/react";
import { accentSolid } from "@/lib/accents";
import type { Accent } from "@/lib/content";

/**
 * Abstract, minimal illustrations built from nodes, connectors and
 * soft gradients. One per project "kind". Gentle, looping motion.
 */

function useLoop() {
  return !useReducedMotion();
}

/** Nodes connected by thin curved lines — "systems / maps". */
export function NodesGlyph({ accent }: { accent: Accent }) {
  const c = accentSolid[accent];
  const animate = useLoop();
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={`ng-${accent}`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor={c} stopOpacity="0.35" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="180" fill={`url(#ng-${accent})`} />
      <path
        d="M52 128 C 96 92, 120 120, 168 66"
        fill="none"
        stroke={c}
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <path
        d="M52 128 C 80 140, 140 150, 190 118"
        fill="none"
        stroke={c}
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {[
        [52, 128, 7],
        [168, 66, 9],
        [190, 118, 5],
        [120, 120, 4],
      ].map(([cx, cy, r], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill={c}
          fillOpacity={0.9}
          animate={animate ? { r: [r, r + 1.5, r] } : undefined}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </svg>
  );
}

/** A flow canvas — rounded rects linked left to right. */
export function FlowGlyph({ accent }: { accent: Accent }) {
  const c = accentSolid[accent];
  const animate = useLoop();
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`fg-${accent}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity="0.28" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" fill={`url(#fg-${accent})`} />
      <path
        d="M78 60 C 110 60, 110 118, 150 118"
        fill="none"
        stroke={c}
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <motion.circle
        cx="78"
        cy="60"
        r="3"
        fill={c}
        animate={animate ? { cx: [78, 150], cy: [60, 118] } : undefined}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      />
      {[
        [40, 44],
        [40, 100],
        [150, 100],
      ].map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="52"
          height="32"
          rx="10"
          fill="white"
          fillOpacity="0.7"
          stroke={c}
          strokeOpacity="0.5"
          strokeWidth="1.25"
        />
      ))}
    </svg>
  );
}

/** Stacked soft layers — "knowledge / library". */
export function LayersGlyph({ accent }: { accent: Accent }) {
  const c = accentSolid[accent];
  const animate = useLoop();
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`lg-${accent}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity="0.3" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" fill={`url(#lg-${accent})`} />
      {[0, 1, 2].map((i) => (
        <motion.rect
          key={i}
          x={60}
          y={54 + i * 26}
          width="120"
          height="20"
          rx="10"
          fill="white"
          fillOpacity={0.7 - i * 0.12}
          stroke={c}
          strokeOpacity="0.4"
          strokeWidth="1.25"
          animate={animate ? { x: [60, 60 + (i - 1) * 8, 60] } : undefined}
          transition={{
            duration: 6 + i,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </svg>
  );
}

/** A calm pulse / metric line — "signal / ops". */
export function PulseGlyph({ accent }: { accent: Accent }) {
  const c = accentSolid[accent];
  const animate = useLoop();
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`pg-${accent}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={c} stopOpacity="0.28" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" fill={`url(#pg-${accent})`} />
      <motion.path
        d="M30 110 Q 70 110 84 90 T 130 90 Q 150 90 160 60 T 210 70"
        fill="none"
        stroke={c}
        strokeOpacity="0.6"
        strokeWidth="1.75"
        strokeLinecap="round"
        animate={animate ? { pathLength: [0.7, 1, 0.7] } : undefined}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      <circle cx="210" cy="70" r="4" fill={c} />
    </svg>
  );
}

export const glyphs = {
  atlas: NodesGlyph,
  loom: FlowGlyph,
  muse: LayersGlyph,
  signal: PulseGlyph,
} as const;
