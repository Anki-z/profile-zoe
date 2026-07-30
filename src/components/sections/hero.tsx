"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { FloatingTag } from "@/components/floating-tag";
import { ParticlePortrait } from "@/components/particle-portrait";
import { hero, heroTags } from "@/lib/content";
import { easeOutSoft, stagger, staggerChild } from "@/lib/motion";

/**
 * Open, asymmetric hero. Nothing is perfectly centered; type is set
 * on an off-kilter editorial grid with tags drifting in the margins.
 * The decorative orb on the right is a particle portrait — hover to
 * disperse it into a photo. Content lifts + fades gently on scroll.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const yTitle = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const yShape = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative min-h-[90dvh] w-full overflow-hidden px-6 pt-24 sm:px-10 lg:px-16"
    >
      {/* Floating tags scattered asymmetrically in the margins */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="absolute left-[8%] top-[22%] pointer-events-auto">
          <FloatingTag {...heroTags[0]} index={0} />
        </div>
        <div className="absolute right-[13%] top-[15%] pointer-events-auto">
          <FloatingTag {...heroTags[1]} index={1} />
        </div>
        <div className="absolute left-[14%] top-[62%] pointer-events-auto">
          <FloatingTag {...heroTags[3]} index={3} />
        </div>
        <div className="absolute right-[24%] bottom-[16%] pointer-events-auto">
          <FloatingTag {...heroTags[4]} index={4} />
        </div>
        <div className="absolute left-[42%] top-[12%] pointer-events-auto">
          <FloatingTag {...heroTags[5]} index={5} />
        </div>
      </div>

      {/* Particle portrait — hover / tap disperses into the photo */}
      <motion.div
        style={{ y: yShape, opacity }}
        className="absolute right-[4%] top-[24%] z-20 hidden lg:block"
      >
        <ParticlePortrait
          src="/portrait.jpg"
          size={300}
          caption="Zoe"
          className="cursor-pointer"
        />
        <motion.span
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none block text-center font-mono text-xs uppercase tracking-[0.25em] text-muted"
        >
          hover to reveal
        </motion.span>
      </motion.div>

      {/* Type composition */}
      <motion.div
        style={{ y: yTitle, opacity }}
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="relative mx-auto flex max-w-6xl flex-col"
      >
        <div className="flex flex-col justify-between pl-1 sm:pl-[8%]" style={{ marginTop: "calc(24vh - 40px)", height: "430px" }}>
          <motion.div variants={staggerChild}>
            <span className="text-ink [font-size:var(--text-title)] [letter-spacing:var(--text-title--letter-spacing)] [line-height:var(--text-title--line-height)]">
              Hello！我是朱安琪
            </span>
          </motion.div>

          <motion.div variants={staggerChild} className="text-base text-muted" style={{ lineHeight: 2 }}>
            <span>你好，欢迎来到这里。</span>
          </motion.div>

          <motion.div variants={staggerChild} className="text-base text-muted" style={{ lineHeight: 2 }}>
            <span>我是一名产品经理，也喜欢研究研究新玩意，比如AI。</span>
          </motion.div>

          <motion.div variants={staggerChild} className="text-base text-muted" style={{ lineHeight: 2 }}>
            <span>工作的时候拆业务，业余的时候拆产品、拆技术、拆各种让我好奇的问题。</span>
          </motion.div>

          <motion.div variants={staggerChild} className="text-base text-muted" style={{ lineHeight: 2 }}>
            <span>这里记录我的项目、思考，以及一些还没想明白的事情。</span>
          </motion.div>

          <motion.div variants={staggerChild} className="flex flex-col gap-1">
            <div className="flex flex-wrap gap-2">
              <motion.span
                animate={{ boxShadow: ["0 0 0px rgba(69,130,240,0.3)", "0 0 10px rgba(69,130,240,0.5)", "0 0 0px rgba(69,130,240,0.3)"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.05, boxShadow: "0 0 16px rgba(69,130,240,0.65)" }}
                className="relative overflow-hidden rounded-full px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
                style={{ background: "rgba(69,130,240,0.3)", border: "1px solid rgba(69,130,240,0.5)" }}
              >
                <motion.span
                  animate={{ left: ["-40%", "120%"] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
                  className="pointer-events-none absolute inset-y-0 w-[30%]"
                  style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)" }}
                />
                ToB 产品经理
              </motion.span>
              <motion.span
                animate={{ boxShadow: ["0 0 0px rgba(140,135,230,0.3)", "0 0 10px rgba(140,135,230,0.5)", "0 0 0px rgba(140,135,230,0.3)"] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.05, boxShadow: "0 0 16px rgba(140,135,230,0.65)" }}
                className="relative overflow-hidden rounded-full px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
                style={{ background: "rgba(140,135,230,0.3)", border: "1px solid rgba(140,135,230,0.5)" }}
              >
                <motion.span
                  animate={{ left: ["-40%", "120%"] }}
                  transition={{ duration: 2.9, repeat: Infinity, ease: "linear", delay: 0.6 }}
                  className="pointer-events-none absolute inset-y-0 w-[30%]"
                  style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)" }}
                />
                AI 探索者
              </motion.span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Portrait for small screens — sits below the intro */}
      <div className="mt-16 flex justify-center lg:hidden">
        <ParticlePortrait
          src="/portrait.jpg"
          size={240}
          caption="Zoe"
          className="cursor-pointer"
        />
      </div>

      {/* Tiny corner rule — editorial detail */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1.2, ease: easeOutSoft }}
        className="absolute bottom-8 left-6 hidden font-mono text-xs uppercase tracking-[0.25em] text-muted sm:left-10 lg:block lg:left-16"
      >
        Portfolio — 2026
      </motion.div>
    </section>
  );
}