"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, X, Sparkles, Edit3, Save } from "lucide-react";
import { DemoVideo } from "@/components/demo-video";
import { aiProjects, type AIProject } from "@/lib/content";
import { accentTint, accentEdge, accentSolid } from "@/lib/accents";
import { easeOutSoft } from "@/lib/motion";

function SectionTitle({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <div className={`mb-10 ${align === "right" ? "text-right" : ""}`}>
      <h2 className="text-3xl font-medium tracking-tight text-white/90 sm:text-4xl">{children}</h2>
      <div className={`mt-3 h-px w-12 bg-white/20 ${align === "right" ? "ml-auto" : ""}`} />
    </div>
  );
}

export function AIProjects() {
  const [current, setCurrent] = useState(aiProjects[0]);
  const [order, setOrder] = useState(aiProjects.map((_, i) => i));
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = aiProjects.find((p) => p.id === activeId) ?? null;
  const reduced = useReducedMotion();

  const bringToFront = (targetIdx: number) => {
    setOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(targetIdx, 1);
      next.unshift(moved);
      return next;
    });
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setActiveId(null); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [active]);

  return (
    <section id="ai" className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32 lg:px-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left — card stack */}
        <div className="order-2 flex items-center justify-center lg:order-1 lg:justify-end">
          <div className="relative flex items-center justify-center" style={{ width: 460, height: 600, perspective: 900 }}>
            {order.map((origIdx, queuePos) => {
              const p = aiProjects[origIdx];
              const total = order.length;
              const tx = -queuePos * 70;
              const ty = queuePos * 100;
              const dir = queuePos % 2 === 0 ? 1 : -1;
              const rotZ = dir * (1.5 + (queuePos % 3) * 0.7);
              const scaleVal = 1 - queuePos * 0.03;
              const isFront = queuePos === 0;
              return (
                <motion.button
                  key={p.id} type="button"
                  layoutId={reduced ? undefined : `ai-card-${p.id}`}
                  onClick={() => {
                    if (isFront) { setCurrent(p); setActiveId(p.id); }
                    else { setCurrent(p); bringToFront(queuePos); }
                  }}
                  className="absolute flex h-80 w-60 cursor-pointer flex-col overflow-hidden rounded-[28px] sm:h-96 sm:w-72"
                  animate={{ x: tx, y: ty, rotateZ: rotZ, scale: scaleVal, zIndex: total - queuePos }}
                  transition={{ type: "spring", stiffness: 260, damping: 24, mass: 0.8 }}
                  style={{
                    background: "rgba(25,25,38,0.92)",
                    backdropFilter: "blur(24px) saturate(120%)",
                    WebkitBackdropFilter: "blur(24px) saturate(120%)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    boxShadow: "0 12px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
                    transformOrigin: "center center",
                  }}
                >
                  <motion.div layoutId={reduced ? undefined : `ai-media-${p.id}`} className="relative h-48 w-full sm:h-56" style={{ background: accentTint[p.accent] }}>
                    <DemoVideo src={undefined} accent={p.accent} className="h-full w-full" />
                  </motion.div>
                  <div className="flex flex-1 flex-col justify-center gap-1 px-6">
                    <div className="mb-1 flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" style={{ color: accentSolid[p.accent] }} strokeWidth={1.75} />
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">AI</span>
                    </div>
                    <motion.h3 layoutId={reduced ? undefined : `ai-title-${p.id}`} className="text-base font-medium text-white/85">{p.name}</motion.h3>
                    <span className="text-xs text-white/35">{p.tagline}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right — project info */}
        <div className="order-1 flex flex-col justify-center lg:order-2 lg:text-right lg:items-end">
          <SectionTitle align="right">AI Lab</SectionTitle>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: easeOutSoft }}
              className="flex flex-col gap-5"
            >
              <div className="flex items-center gap-2 justify-end">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/30">AI Project</span>
                <Sparkles className="h-4 w-4" style={{ color: accentSolid[current.accent] }} strokeWidth={1.75} />
              </div>
              <h3 className="text-2xl font-medium text-white/85">{current.name}</h3>
              <p className="text-sm leading-relaxed text-white/50">{current.tagline}</p>
              <p className="text-sm leading-relaxed whitespace-pre-line text-white/60">{current.description}</p>

              <div className="flex justify-end">
                <button
                  onClick={() => setActiveId(current.id)}
                  className="inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white/80 transition-all duration-500 hover:text-white"
                  style={{
                    background: accentTint[current.accent],
                    border: `1px solid ${accentEdge[current.accent]}`,
                  }}
                >
                  <span className="text-white/50">←</span>
                  产品故事
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <ExpandedCard key={active.id} project={active} onClose={() => setActiveId(null)} reduced={!!reduced} />
        )}
      </AnimatePresence>
    </section>
  );
}

function AIEditor({ project, onSave, onClose }: { project: AIProject; onSave: (p: AIProject) => void; onClose: () => void }) {
  const [story, setStory] = useState(project.description);
  const [evalDesign, setEvalDesign] = useState(project.evalDesign || "");
  const [reflection, setReflection] = useState(project.reflection || "");
  const [tags, setTags] = useState(project.tags.join(", "));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#12121a] backdrop-blur-xl"
        style={{ boxShadow: "0 16px 64px rgba(0,0,0,0.6)" }}>
        <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
          <span className="text-sm font-medium text-white/70">编辑内容</span>
          <div className="flex items-center gap-2">
            <button onClick={() => {
              onSave({ ...project, description: story, evalDesign, tags: tags.split(/[,，\n]/).map(t => t.trim()).filter(Boolean), reflection });
            }} className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs text-white/80 hover:bg-white/15">
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} /> 保存
            </button>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-white/40 hover:text-white/70">
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto p-6 flex flex-col gap-5">
          <EditField label="产品故事" value={story} onChange={setStory} />
          <EditField label="评测设计" value={evalDesign} onChange={setEvalDesign} />
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.15em] text-white/40 mb-2 block">标签</span>
            <input value={tags} onChange={(e) => setTags(e.target.value)}
              className="w-full rounded-xl border border-white/[0.05] bg-white/[0.02] p-3 text-sm text-white/60 outline-none placeholder:text-white/15 focus:border-white/[0.1]"
              placeholder="用逗号分隔，如：LLM, Agent, 效率工具" />
          </div>
          <EditField label="项目思考" value={reflection} onChange={setReflection} />
        </div>
      </motion.div>
    </motion.div>
  );
}

function EditField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <span className="text-xs font-medium uppercase tracking-[0.15em] text-white/40 mb-2 block">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={6}
        className="w-full resize-none rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 text-sm leading-relaxed text-white/60 outline-none placeholder:text-white/15 focus:border-white/[0.1]" />
    </div>
  );
}

function ExpandedCard({ project, onClose, reduced }: { project: AIProject; onClose: () => void; reduced: boolean }) {
  const storageKey = `ai-detail-${project.id}`;
  const [editable, setEditable] = useState(() => {
    if (typeof window === "undefined") return project;
    const saved = localStorage.getItem(storageKey);
    return saved ? { ...project, ...JSON.parse(saved) } : project;
  });
  const [editing, setEditing] = useState(false);

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4 sm:p-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: easeOutSoft }} onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-md" />
      <motion.div layoutId={reduced ? undefined : `ai-card-${project.id}`}
        initial={reduced ? { opacity: 0, scale: 0.98 } : undefined}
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
          <motion.div layoutId={reduced ? undefined : `ai-media-${project.id}`} className="relative h-48 w-full sm:h-72">
            <DemoVideo src={project.video || undefined} accent={project.accent} className="h-full w-full" />
          </motion.div>
          <div className="flex flex-col gap-6 p-8 sm:p-10">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4" style={{ color: accentSolid[project.accent] }} strokeWidth={1.75} />
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/35">AI Project</span>
              </div>
              <motion.h3 layoutId={reduced ? undefined : `ai-title-${project.id}`} className="text-3xl font-medium text-white/90 [letter-spacing:-0.03em] sm:text-4xl">{project.name}</motion.h3>
              <p className="mt-2 text-lg text-white/50">{project.tagline}</p>
            </div>
                        {/* 产品故事 */}
            <div>
              <h4 className="mb-3 text-lg font-medium" style={{ color: accentSolid[project.accent] }}>产品故事</h4>
              <p className="text-sm leading-relaxed whitespace-pre-line text-white/55">{editable.description || "暂无内容"}</p>
            </div>
            {/* 评测设计 */}
            <div>
              <h4 className="mb-3 text-lg font-medium" style={{ color: accentSolid[project.accent] }}>评测设计</h4>
              <p className="text-sm leading-relaxed whitespace-pre-line text-white/55">{editable.evalDesign || "暂无内容"}</p>
            </div>
            {/* 项目思考 */}
            <div>
              <h4 className="mb-3 text-lg font-medium" style={{ color: accentSolid[project.accent] }}>项目思考</h4>
              <p className="text-sm leading-relaxed whitespace-pre-line text-white/55">{editable.reflection || "暂无内容"}</p>
            </div>
            {/* 标签 — at bottom */}
            {editable.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/[0.05]">{editable.tags.map((t: string) => (
                <span key={t} className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-xs text-white/50">{t}</span>
              ))}</div>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {editing && (
          <AIEditor
            project={editable}
            onSave={(data) => { setEditable(data); localStorage.setItem(storageKey, JSON.stringify(data)); setEditing(false); }}
            onClose={() => setEditing(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
