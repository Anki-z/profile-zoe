"use client";

import { useState } from "react";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useTransform,
  AnimatePresence,
} from "motion/react";
import { Menu, X } from "lucide-react";
import { navItems } from "@/lib/content";
import { easeOutSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Floating glass navigation. On scroll it shrinks, tightens its
 * padding and deepens its blur/opacity via smooth interpolation.
 */
export function Navigation() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 40);
  });

  // Smoothly interpolate the top offset as you scroll.
  const top = useTransform(scrollY, [0, 120], [24, 12]);

  return (
    <motion.header
      style={{ top }}
      className="fixed inset-x-0 z-50 mx-auto flex justify-center px-4"
    >
      <motion.nav
        initial={false}
        animate={{
          paddingLeft: scrolled ? 14 : 20,
          paddingRight: scrolled ? 14 : 20,
          paddingTop: scrolled ? 8 : 12,
          paddingBottom: scrolled ? 8 : 12,
        }}
        transition={{ duration: 0.6, ease: easeOutSoft }}
        className={cn(
          "flex w-full max-w-2xl items-center justify-between gap-6 rounded-full transition-colors duration-500",
          scrolled ? "glass-strong shadow-[var(--shadow-soft)]" : "glass"
        )}
      >
        {/* Logo */}
        <a
          href="#top"
          className="group flex items-center gap-2 pl-2 text-sm font-medium tracking-tight text-ink"
        >
          <motion.span
            animate={{ scale: scrolled ? 0.9 : 1 }}
            transition={{ duration: 0.6, ease: easeOutSoft }}
            className="grid h-7 w-7 place-items-center rounded-full bg-ink text-paper"
          >
            <span className="font-mono text-[13px]">z</span>
          </motion.span>
          <span className="hidden sm:inline">Zoe</span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="relative rounded-full px-3 py-1.5 text-sm text-muted transition-colors duration-300 hover:text-ink"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Resume CTA */}
        <a
          href="#"
          className="hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper shadow-[var(--shadow-soft)] transition-all duration-500 ease-[var(--ease-out-soft)] hover:shadow-[var(--shadow-lift)] md:inline-block"
        >
          Resume
        </a>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="grid h-9 w-9 place-items-center rounded-full text-ink md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </motion.nav>

      {/* Mobile sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: easeOutSoft }}
            className="glass-strong absolute top-20 mx-4 w-[calc(100%-2rem)] max-w-2xl rounded-3xl p-4 shadow-[var(--shadow-lift)] md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl px-4 py-3 text-base text-ink/80 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#"
                  onClick={() => setOpen(false)}
                  className="mt-1 block rounded-2xl bg-ink px-4 py-3 text-center text-base font-medium text-paper"
                >
                  Resume
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
