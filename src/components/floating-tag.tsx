"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMagnetic } from "@/lib/use-magnetic";
import { accentTint, accentEdge, accentGlow } from "@/lib/accents";
import type { Accent } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * A pill that breathes + shimmers — slowly floats, has a subtle border
 * glow that pulses, and drifts toward the cursor. Feels like a particle
 * cluster rather than a flat label.
 */
export function FloatingTag({
  label,
  accent,
  index = 0,
  className,
  drift = true,
}: {
  label: string;
  accent: Accent;
  index?: number;
  className?: string;
  drift?: boolean;
}) {
  const reduced = useReducedMotion();
  const { ref, x, y } = useMagnetic<HTMLDivElement>({ strength: 10, radius: 130 });

  const dur = 5 + (index % 3) * 1.4;
  const floatAmp = 8 + (index % 3) * 3;
  const shimmerDur = 3 + (index % 3) * 0.8;

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={cn("pointer-events-auto inline-flex", className)}
    >
      <motion.span
        animate={
          reduced || !drift
            ? undefined
            : {
                y: [0, -floatAmp, 0, floatAmp * 0.5, 0],
                rotate: [0, index % 2 ? 1 : -1, 0, index % 2 ? -0.5 : 0.5, 0],
                opacity: [0.82, 1, 0.88, 1, 0.82],
                boxShadow: [
                  `0 0 0px ${accentGlow[accent]}`,
                  `0 0 8px ${accentGlow[accent]}`,
                  `0 0 2px ${accentGlow[accent]}`,
                  `0 0 8px ${accentGlow[accent]}`,
                  `0 0 0px ${accentGlow[accent]}`,
                ],
              }
        }
        transition={{
          duration: dur,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.4,
        }}
        whileHover={{
          y: -6,
          scale: 1.05,
          boxShadow: `0 0 16px ${accentGlow[accent]}`,
          transition: { duration: 0.35 },
        }}
        className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm text-ink/80 backdrop-blur-sm transition-colors duration-500"
        style={{
          background: accentTint[accent],
          borderColor: accentEdge[accent],
        }}
      >
        {/* Shimmer sweep across the tag */}
        <span
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          aria-hidden
        >
          <motion.span
            animate={
              reduced
                ? undefined
                : {
                    left: ["-40%", "120%"],
                  }
            }
            transition={{
              duration: shimmerDur,
              repeat: Infinity,
              ease: "linear",
              delay: index * 0.5,
            }}
            className="absolute top-0 h-full w-[30%]"
            style={{
              background: `linear-gradient(90deg, transparent, ${accentGlow[accent]}, transparent)`,
              filter: "blur(4px)",
            }}
          />
        </span>

        {/* Dot — softly pulsing */}
        <motion.span
          animate={
            reduced
              ? undefined
              : {
                  scale: [1, 1.4, 1],
                  opacity: [0.7, 1, 0.7],
                }
          }
          transition={{
            duration: 2.4 + index * 0.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative h-1.5 w-1.5 rounded-full"
          style={{ background: accentEdge[accent] }}
        />
        {label}
      </motion.span>
    </motion.div>
  );
}
