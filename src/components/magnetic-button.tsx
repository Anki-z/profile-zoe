"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useMagnetic } from "@/lib/use-magnetic";
import { cn } from "@/lib/utils";

/**
 * Rounded pill button with a soft shadow, a magnetic pull toward the
 * cursor, and an arrow that slides on hover. Never flashy.
 */
export function MagneticButton({
  children,
  href,
  variant = "solid",
  className,
  withArrow = true,
}: {
  children: React.ReactNode;
  href?: string;
  variant?: "solid" | "ghost";
  className?: string;
  withArrow?: boolean;
}) {
  const { ref, x, y } = useMagnetic<HTMLAnchorElement>({ strength: 8, radius: 100 });

  const base =
    "group relative inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-[box-shadow,background-color,color] duration-500 ease-[var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
  const styles =
    variant === "solid"
      ? "bg-ink text-paper shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)] hover:bg-ink/90"
      : "text-ink border border-ink/10 bg-paper/60 hover:bg-paper hover:border-ink/20 hover:shadow-[var(--shadow-soft)]";

  return (
    <motion.a
      ref={ref}
      href={href}
      style={{ x, y }}
      className={cn(base, styles, className)}
    >
      <span className="relative">{children}</span>
      {withArrow && (
        <ArrowRight
          className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-1"
          strokeWidth={1.75}
        />
      )}
    </motion.a>
  );
}
