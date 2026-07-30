"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { X, Play, ChevronDown, Edit3 } from "lucide-react";
import { ProjectStack } from "@/components/project-stack";
import { ContentEditor } from "@/components/content-editor";
import { projects, type Project } from "@/lib/content";
import { accentTint, accentSolid, accentEdge } from "@/lib/accents";
import { easeOutSoft } from "@/lib/motion";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="text-3xl font-medium tracking-tight text-white/90 sm:text-4xl">
        {children}
      </h2>
      <div className="mt-3 h-px w-12 bg-white/20" />
    </div>
  );
}

export function Projects() {
  const [current, setCurrent] = useState(projects[0]);
  const [active, setActive] = useState<Project | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setActive(null); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [active]);

  return (
    <section id="work" className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32 lg:px-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left — project info */}
        <div className="flex flex-col justify-center">
          <SectionTitle>Work</SectionTitle>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: easeOutSoft }}
              className="flex flex-col gap-5"
            >
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/30">
                  {current.timeline}
                </span>
                <h3 className="mt-2 text-2xl font-medium text-white/85">{current.name}</h3>
              </div>

              <p className="text-sm leading-relaxed text-white/50">
                <span className="text-white/35">Problem</span>
                <br />
                {current.challenge}
              </p>
              <p className="text-sm leading-relaxed text-white/65">
                <span className="text-white/35">Outcome</span>
                <br />
                {current.outcome}
              </p>

              {current.detail && (
                <button
                  onClick={() => setActive(current)}
                  className="inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white/80 transition-all duration-500 hover:text-white"
                  style={{
                    background: accentTint[current.accent],
                    border: `1px solid ${accentEdge[current.accent]}`,
                  }}
                >
                  产品故事
                  <span className="text-white/50">→</span>
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right — card stack */}
        <div className="flex items-center justify-center lg:justify-start">
          <ProjectStack
            projects={projects}
            onCardClick={(p) => setCurrent(p)}
            onDetailClick={(p) => { if (p.detail) setActive(p); }}
          />
        </div>
      </div>

      <AnimatePresence>
        {active && active.detail && (
          <ExpandedCard key={active.id} project={active} onClose={() => setActive(null)} reduced={!!reduced} />
        )}
      </AnimatePresence>
    </section>
  );
}

function ExpandedCard({
  project, onClose, reduced,
}: { project: Project; onClose: () => void; reduced: boolean }) {
  const storageKey = `project-detail-${project.id}`;
  const [detail, setDetail] = useState(() => {
    if (typeof window === "undefined") return project.detail!;
    const saved = localStorage.getItem(storageKey);
    return saved ? (JSON.parse(saved) as NonNullable<Project["detail"]>) : project.detail!;
  });
  const [editing, setEditing] = useState(false);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const toggleSection = (i: number) => setOpenSections((prev) => ({ ...prev, [i]: !prev[i] }));

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4 sm:p-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: easeOutSoft }} onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-md" />
      <motion.div initial={reduced ? { opacity: 0, scale: 0.98 } : undefined}
        animate={reduced ? { opacity: 1, scale: 1 } : undefined}
        exit={reduced ? { opacity: 0, scale: 0.98 } : undefined}
        transition={{ duration: 0.5, ease: easeOutSoft }}
        className="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[32px] border border-white/[0.06] bg-[#0f0f17] backdrop-blur-xl"
        style={{ boxShadow: "0 0 40px rgba(0,0,0,0.4)" }}>
        <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.05] text-white/80 backdrop-blur-sm transition-all hover:bg-white/[0.12] hover:text-white">
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain custom-scrollbar" onWheel={(e) => e.stopPropagation()}>
          <div className="relative w-full overflow-hidden" style={{ background: accentTint[project.accent] }}>
            {project.image ? (
              <img src={project.image} alt={project.name} className="w-full" loading="eager" />
            ) : (
              <div className="flex h-48 w-full items-center justify-center sm:h-60">
                <Play className="h-12 w-12" style={{ color: accentSolid[project.accent] }} strokeWidth={1.5} />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-8 p-8 sm:p-10">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/35">{project.timeline}</span>
              <h3 className="mt-2 text-3xl font-medium text-white/90 [letter-spacing:-0.03em] sm:text-4xl">{project.name}</h3>
            </div>
            {detail.intro && <SectionBlock title="产品介绍" accent={project.accent}><p className="text-base leading-relaxed whitespace-pre-line text-white/65">{detail.intro}</p></SectionBlock>}
            <SectionBlock title="产品故事" accent={project.accent}><p className="text-base leading-relaxed whitespace-pre-line text-white/65">{detail.story}</p></SectionBlock>
            {detail.representativeProjects.length > 0 && detail.layout === "flat" && detail.representativeProjects.map((rp: {title: string; content: string}, i: number) => (
              <SectionBlock key={i} title={rp.title} accent={project.accent}><p className="text-base leading-relaxed whitespace-pre-line text-white/65">{rp.content}</p></SectionBlock>
            ))}
            {detail.representativeProjects.length > 0 && detail.layout !== "flat" && (
              <SectionBlock title="代表项目" accent={project.accent}>
                <div className="flex flex-col gap-3">{detail.representativeProjects.map((rp: {title: string; content: string}, i: number) => (
                  <div key={i} className="overflow-hidden rounded-2xl border border-white/[0.05] bg-white/[0.02]">
                    <button type="button" onClick={() => toggleSection(i)} className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-white/[0.03]">
                      <span className="text-sm font-medium text-white/70">{rp.title}</span>
                      <motion.span animate={{ rotate: openSections[i] ? 180 : 0 }} transition={{ duration: 0.3 }}>
                        <ChevronDown className="h-4 w-4 text-white/35" strokeWidth={1.5} />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>{openSections[i] && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: easeOutSoft }} className="overflow-hidden">
                        <p className="px-5 pb-5 text-sm leading-relaxed whitespace-pre-line text-white/50">{rp.content}</p>
                      </motion.div>
                    )}</AnimatePresence>
                  </div>
                ))}</div>
              </SectionBlock>
            )}
            <SectionBlock title="项目思考" accent={project.accent}><p className="text-base leading-relaxed whitespace-pre-line text-white/65">{detail.reflection}</p></SectionBlock>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {editing && (
          <ContentEditor
            intro={detail.intro}
            story={detail.story}
            reflection={detail.reflection}
            representativeProjects={detail.representativeProjects}
            layout={detail.layout}
            onSave={(data) => {
              const updated = { ...detail, ...data } as typeof detail;
              setDetail(updated);
              localStorage.setItem(storageKey, JSON.stringify(updated));
              setEditing(false);
            }}
            onClose={() => setEditing(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SectionBlock({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-4 inline-block text-lg font-medium" style={{ color: (accentSolid as Record<string, string>)[accent] }}>{title}</h4>
      {children}
    </div>
  );
}
