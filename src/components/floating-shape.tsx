"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * A single soft, slowly-morphing gradient orb — the hero's quiet
 * focal point. Breathes in scale and hue-rotation, never spins fast.
 */
export function FloatingShape({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={className}
      animate={
        reduced
          ? undefined
          : { scale: [1, 1.06, 1], rotate: [0, 8, 0], y: [0, -10, 0] }
      }
      transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
    >
      <div
        className="h-full w-full rounded-full opacity-80 blur-[2px]"
        style={{
          background:
            "conic-gradient(from 120deg, #c9c5ff, #6ea8fe, #86d7b9, #f5d98b, #c9c5ff)",
          maskImage:
            "radial-gradient(circle at 50% 50%, black 38%, transparent 68%)",
          WebkitMaskImage:
            "radial-gradient(circle at 50% 50%, black 38%, transparent 68%)",
        }}
      />
    </motion.div>
  );
}
