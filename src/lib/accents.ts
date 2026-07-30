import type { Accent } from "./content";

/**
 * Single-hue blue accent system — gradient from sky to deep blue.
 * All four accent slots map to different depths of the same blue spectrum.
 */
const B = (r: number, g: number, b: number, a: number) =>
  `rgba(${r},${g},${b},${a})`;

export const accentTint: Record<Accent, string> = {
  blue: B(91, 156, 245, 0.20),
  green: B(91, 156, 245, 0.15),
  yellow: B(91, 156, 245, 0.22),
  lavender: B(145, 185, 248, 0.18),
};

export const accentSolid: Record<Accent, string> = {
  blue: "#5b9cf5",
  green: "#7ab4f7",
  yellow: "#93c8f8",
  lavender: "#a8d0f9",
};

export const accentEdge: Record<Accent, string> = {
  blue: B(91, 156, 245, 0.45),
  green: B(91, 156, 245, 0.35),
  yellow: B(91, 156, 245, 0.50),
  lavender: B(145, 185, 248, 0.42),
};

export const accentGlow: Record<Accent, string> = {
  blue: B(91, 156, 245, 0.65),
  green: B(91, 156, 245, 0.50),
  yellow: B(91, 156, 245, 0.70),
  lavender: B(145, 185, 248, 0.60),
};
