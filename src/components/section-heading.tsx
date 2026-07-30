"use client";

import { motion } from "motion/react";
import { riseIn, inView, stagger, staggerChild } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Editorial section header: a tiny numbered eyebrow above a large,
 * loosely-tracked title. Titles fade upward as they enter.
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  align = "left",
  className,
  showEyebrow = true,
}: {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  align?: "left" | "right";
  className?: string;
  showEyebrow?: boolean;
}) {
  return (
    <motion.header
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={inView}
      className={cn(
        "flex flex-col gap-4",
        align === "right" && "items-end text-right",
        className
      )}
    >
      {showEyebrow && eyebrow && (
        <motion.div
          variants={staggerChild}
          className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted"
        >
          {index && <><span>{index}</span><span className="h-px w-8 bg-ink/20" /></>}
          <span>{eyebrow}</span>
        </motion.div>
      )}
      <motion.h2
        variants={riseIn}
        className="max-w-4xl text-balance font-medium text-ink [font-size:var(--text-title)] [letter-spacing:var(--text-title--letter-spacing)] [line-height:var(--text-title--line-height)]"
      >
        {title}
      </motion.h2>
    </motion.header>
  );
}
