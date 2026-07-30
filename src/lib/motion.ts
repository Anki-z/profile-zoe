import type { Variants, Transition } from "motion/react";

/** Slow, breathing easing — the signature of this site. */
export const easeOutSoft: Transition["ease"] = [0.16, 1, 0.3, 1];

/** Gentle spring for magnetic / drifting elements. No overshoot. */
export const softSpring: Transition = {
  type: "spring",
  stiffness: 120,
  damping: 20,
  mass: 0.6,
};

/** Section title: fades and rises into place. */
export const riseIn: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1, ease: easeOutSoft },
  },
};

/** Staggered container for editorial groups. */
export const stagger: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

/** Child of a staggered group. */
export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: easeOutSoft },
  },
};

/** Shared viewport config so every reveal fires the same way. */
export const inView = { once: true, amount: 0.35 } as const;
