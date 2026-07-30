"use client";

import { motion, useReducedMotion } from "motion/react";
import { mbti, gallup, csPersonality, zodiac, risingSign, type MBTIDimension } from "@/lib/content";
import { accentTint, accentSolid } from "@/lib/accents";
import { easeOutSoft } from "@/lib/motion";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="text-3xl font-medium tracking-tight text-white/90 sm:text-4xl">{children}</h2>
      <div className="mt-3 h-px w-12 bg-white/20" />
    </div>
  );
}

function DimensionBar({ dim, accent }: { dim: MBTIDimension; accent: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between font-mono text-xs tracking-[0.15em] text-white/40">
        <span>{dim.left}</span><span>{dim.right}</span>
      </div>
      <div className="relative h-1.5 w-full rounded-full bg-white/[0.04]">
        <motion.div initial={{ width: 0 }} whileInView={{ width: `${dim.value}%` }} viewport={{ once: true }}
          transition={{ duration: 1.2, ease: easeOutSoft }} className="absolute inset-y-0 rounded-full" style={{ background: accent }} />
        <motion.div initial={{ left: "0%" }} whileInView={{ left: `${dim.value}%` }} viewport={{ once: true }}
          transition={{ duration: 1.2, ease: easeOutSoft }}
          className="absolute -top-[3px] h-[18px] w-[18px] -translate-x-1/2 rounded-full border-2"
          style={{ background: "var(--color-paper)", borderColor: accent }} />
      </div>
    </div>
  );
}

function TasteCard({ children, accent }: { children: React.ReactNode; accent: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      whileHover={reduced ? undefined : { y: -4 }}
      transition={{ duration: 0.5, ease: easeOutSoft }}
      className="relative overflow-hidden rounded-[24px] border border-white/[0.05] bg-white/[0.02] backdrop-blur-md p-6"
      style={{ boxShadow: "0 0 20px rgba(0,0,0,0.2)" }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-15"
        style={{ background: `radial-gradient(60% 60% at 30% 20%, ${accentTint[accent as keyof typeof accentTint]}, transparent 70%)` }} />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export function Profile() {
  const a = accentSolid["blue"];

  return (
    <section id="profile" className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32 lg:px-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left — About + description */}
        <div className="flex flex-col justify-center">
          <SectionTitle>Profile</SectionTitle>
          <p className="text-base leading-relaxed text-white/50 max-w-md">
            我喜欢分析产品，也喜欢分析自己。
            <br /><br />
            性格测试、能力模型甚至星座，都是帮助我认识自己的工具。
            <br /><br />
            我想全面地知道，我的优势在哪里，我如何发挥它，以及如何持续成长。
          </p>
        </div>

        {/* Right — assessment cards */}
        <div className="flex flex-col gap-4">
          {/* MBTI */}
          <TasteCard accent="blue">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/35">MBTI · 16 型人格</span>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-3xl font-light tracking-tight" style={{ color: a }}>{mbti.type}</span>
              <span className="text-sm text-white/50">{mbti.label}</span>
            </div>
            <p className="mt-1 text-xs text-white/35">善于思辨、热爱探索可能性的创新者。喜欢挑战常规，在快速变化中找到最优解。</p>
            <div className="mt-4 flex flex-col gap-3">
              {mbti.dimensions.map((dim) => <DimensionBar key={dim.left} dim={dim} accent={a} />)}
            </div>
          </TasteCard>

          {/* 太阳星座 + 上升星座 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TasteCard accent="yellow">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">太阳星座</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xl">{zodiac.emoji}</span>
                <span className="text-2xl font-light" style={{ color: accentSolid["yellow"] }}>{zodiac.sign}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/35">{zodiac.traits.join(" · ")}</p>
            </TasteCard>

            <TasteCard accent="lavender">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">上升星座</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xl">{risingSign.emoji}</span>
                <span className="text-2xl font-light" style={{ color: accentSolid["lavender"] }}>{risingSign.sign}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/35">{risingSign.traits.join(" · ")}</p>
            </TasteCard>
          </div>

          {/* DISC + 盖洛普 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TasteCard accent="green">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">DISC</span>
              <div className="mt-2">
                <span className="text-2xl font-light" style={{ color: accentSolid["green"] }}>{csPersonality.type}</span>
                <span className="ml-2 text-xs text-white/45">{csPersonality.label}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/35">{csPersonality.description.slice(0, 60)}...</p>
            </TasteCard>

            <TasteCard accent="blue">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">盖洛普</span>
              <div className="mt-2 text-xs text-white/45">Top 10</div>
              <div className="mt-2 flex gap-4">
                <div className="flex flex-col gap-0.5 flex-1">
                  {gallup.strengths.slice(0, 5).map((s, i) => (
                    <span key={i} className="text-xs text-white/55">{i + 1}. {s.name}</span>
                  ))}
                </div>
                <div className="flex flex-col gap-0.5 flex-1">
                  {gallup.strengths.slice(5, 10).map((s, i) => (
                    <span key={i} className="text-xs text-white/55">{i + 6}. {s.name}</span>
                  ))}
                </div>
              </div>
            </TasteCard>
          </div>
        </div>
      </div>
    </section>
  );
}
