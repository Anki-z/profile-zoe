"use client";

import { motion } from "motion/react";
import { riseIn, inView } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Fade + rise + de-blur as content enters the viewport.
 * The default reveal used across every section for a shared rhythm.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "h2" | "p" | "li";
}) {
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={cn(className)}
      variants={riseIn}
      initial="hidden"
      whileInView="visible"
      viewport={inView}
      transition={{ delay }}
    >
      {children}
    </MotionTag>
  );
}
