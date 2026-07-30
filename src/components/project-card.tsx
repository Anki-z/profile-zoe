"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content";
import { glyphs } from "@/components/illustrations";
import { accentTint, accentEdge, accentGlow } from "@/lib/accents";
import { easeOutSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * An editorial project card. On hover: lifts 8px, shadow deepens, a
 * soft accent gradient drifts, the arrow appears and the title grows
 * slightly. Transitions run 400–600ms on ease-out.
 */
export function ProjectCard({
  project,
  variant = "small",
  className,
}: {
  project: Project;
  variant?: "featured" | "small" | "vertical" | "note";
  className?: string;
}) {
  const reduced = useReducedMotion();
  const Glyph = glyphs[project.id as keyof typeof glyphs];
  const featured = variant === "featured";
  const note = variant === "note";

  return (
    <motion.article
      whileHover={
        reduced
          ? undefined
          : {
              y: -8,
              boxShadow: `0 0 30px ${accentGlow[project.accent]}, 0 8px 32px rgba(0,0,0,0.3)`,
            }
      }
      transition={{ duration: 0.5, ease: easeOutSoft }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[28px] border border-white/[0.04] bg-white/[0.02] backdrop-blur-md",
        "transition-all duration-500 hover:border-white/[0.08]",
        featured ? "p-8 sm:p-10" : note ? "p-7" : "p-7",
        className
      )}
      style={{
        boxShadow: "0 0 20px rgba(0,0,0,0.2)",
      }}
    >
      {/* Drifting accent gradient wash */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background: `radial-gradient(120% 90% at 20% 0%, ${accentTint[project.accent]} 0%, transparent 60%)`,
        }}
        animate={
          reduced
            ? undefined
            : { backgroundPosition: ["0% 0%", "30% 20%", "0% 0%"] }
        }
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Top row: meta */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            {project.timeline}
          </span>
          <motion.h3
            className={cn(
              "font-medium text-ink transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5",
              featured
                ? "text-4xl sm:text-5xl [letter-spacing:-0.03em]"
                : "text-2xl [letter-spacing:-0.02em]"
            )}
          >
            {project.name}
          </motion.h3>
          <span className="text-sm text-muted">{project.role}</span>
        </div>

        <span
          className="grid h-9 w-9 shrink-0 translate-x-1 place-items-center rounded-full border opacity-0 transition-all duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-0 group-hover:opacity-100"
          style={{ borderColor: accentEdge[project.accent] }}
        >
          <ArrowUpRight className="h-4 w-4 text-ink" strokeWidth={1.5} />
        </span>
      </div>

      {/* Illustration */}
      {!note && (
        <div
          className={cn(
            "relative z-10 my-6 overflow-hidden rounded-2xl",
            featured ? "h-56 sm:h-64" : "h-36"
          )}
          style={{ background: accentTint[project.accent] }}
        >
          {Glyph ? <Glyph accent={project.accent} /> : null}
        </div>
      )}

      {/* Body: challenge + outcome */}
      <div className="relative z-10 flex flex-1 flex-col gap-4">
        {featured && (
          <p className="measure text-pretty text-base leading-relaxed text-muted">
            <span className="text-ink/70">Challenge — </span>
            {project.challenge}
          </p>
        )}
        <p
          className={cn(
            "text-pretty leading-relaxed text-ink/80",
            featured ? "text-base" : "text-sm",
            note && "mt-1"
          )}
        >
          {note ? project.challenge : (
            <>
              <span className="text-muted">Outcome — </span>
              {project.outcome}
            </>
          )}
        </p>
      </div>

      {/* Keywords */}
      <div className="relative z-10 mt-6 flex flex-wrap gap-2">
        {project.keywords.map((k) => (
          <span
            key={k}
            className="rounded-full border border-ink/[0.07] bg-paper/60 px-3 py-1 text-xs text-muted"
          >
            {k}
          </span>
        ))}
      </div>
    </motion.article>
  );
}
