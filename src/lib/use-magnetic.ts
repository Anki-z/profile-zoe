"use client";

import { useEffect, useRef } from "react";
import {
  useMotionValue,
  useSpring,
  useReducedMotion,
  type MotionValue,
} from "motion/react";

type Options = {
  /** How far (px) the element can travel toward the cursor. */
  strength?: number;
  /** Radius (px) within which the cursor starts to pull. */
  radius?: number;
};

/**
 * Magnetic proximity: an element drifts a few pixels toward the
 * cursor when it comes near, then eases home. Used for tags and
 * buttons. Returns a ref + spring x/y to bind to a motion element.
 */
export function useMagnetic<T extends HTMLElement>({
  strength = 6,
  radius = 120,
}: Options = {}): {
  ref: React.RefObject<T | null>;
  x: MotionValue<number>;
  y: MotionValue<number>;
} {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 130, damping: 18, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 130, damping: 18, mass: 0.5 });

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < radius) {
        const pull = (1 - dist / radius) * strength;
        const angle = Math.atan2(dy, dx);
        x.set(Math.cos(angle) * pull);
        y.set(Math.sin(angle) * pull);
      } else {
        x.set(0);
        y.set(0);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, radius, strength, x, y]);

  return { ref, x: sx, y: sy };
}
