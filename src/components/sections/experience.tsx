"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { experiences, type Experience as Exp } from "@/lib/content";
import { accentSolid, accentTint } from "@/lib/accents";
import { inView, staggerChild, stagger } from "@/lib/motion";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="text-3xl font-medium tracking-tight text-white/90 sm:text-4xl">{children}</h2>
      <div className="mt-3 h-px w-12 bg-white/20" />
    </div>
  );
}

export function Experience() {
  return (
    <section id="experience" className="relative mx-auto max-w-7xl px-6 py-48 sm:px-10 sm:py-64 lg:px-16">
      {experiences.map((exp) => (
        <Page key={exp.company} exp={exp} />
      ))}
    </section>
  );
}

function Page({ exp }: { exp: Exp }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yYear = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const opacityYear = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 0.08, 0.08, 0]);

  return (
    <div ref={ref} className="relative grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
      {/* Left — title + meta */}
      <div className="flex flex-col justify-center">
        <SectionTitle>Experience</SectionTitle>

        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={inView} className="flex flex-col gap-4">
          <motion.div variants={staggerChild} className="flex items-center gap-3">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: accentSolid[exp.accent] }} />
            <span className="font-mono text-sm uppercase tracking-[0.25em] text-white/40">{exp.year} · {exp.location}</span>
          </motion.div>
          <motion.h3 variants={staggerChild} className="text-4xl font-medium text-white/90 [letter-spacing:-0.03em] sm:text-5xl">
            {exp.company}
          </motion.h3>
          <motion.p variants={staggerChild} className="text-lg text-white/50">{exp.role}</motion.p>
        </motion.div>
      </div>

      {/* Right — achievements */}
      <div className="flex flex-col justify-center">
        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={inView} className="flex flex-col gap-1">
          <div className="flex flex-col">
            {exp.achievements.map((a, i) => (
              <motion.div key={i} variants={staggerChild} className="group flex items-baseline gap-4 border-b border-white/[0.05] py-5">
                <span className="font-mono text-sm text-white/20">0{i + 1}</span>
                <p className="text-lg leading-relaxed text-white/60">{a}</p>
              </motion.div>
            ))}
          </div>

          <motion.div variants={staggerChild} className="mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm" style={{ background: accentTint[exp.accent] }}>
            <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: accentSolid[exp.accent] }} />
            <span className="text-white/70">在职中 · Present</span>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
