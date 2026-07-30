"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * A canvas particle portrait.
 *
 *  Rest  → particles collapse into a soft, gently-rotating colour orb.
 *  Hover → particles disperse outward, then reassemble into a photo.
 *  Leave → they flow back into the orb.
 *
 * On reduced-motion the photo simply cross-fades in/out on hover.
 */

const PALETTE = [
  [74, 138, 232],  // deep blue
  [91, 156, 245],  // mid blue
  [122, 180, 247], // light blue
  [168, 208, 249], // pale blue
];

type Particle = {
  bx: number; // ball position
  by: number;
  px: number; // photo position
  py: number;
  br: number; // ball colour
  bg: number;
  bb: number;
  pr: number; // photo colour
  pg: number;
  pb: number;
  sx: number; // scatter direction (mid-transition bulge)
  sy: number;
  sm: number; // scatter magnitude
  dot: number;
};

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function ParticlePortrait({
  src,
  size = 300,
  className,
  caption,
}: {
  src: string;
  size?: number;
  className?: string;
  caption?: string;
}) {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState(false);
  const hoverRef = useRef(false);

  // Sync hover state into a ref the animation loop can read, without
  // touching the ref during render.
  useEffect(() => {
    hoverRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Canvas is larger than the photo box so particles can spread out.
    const box = size;
    const pad = size * 0.28;
    const cssW = box + pad * 2;
    const cssH = box + pad * 2;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    ctx.scale(dpr, dpr);

    const cx = cssW / 2;
    const cy = cssH / 2;

    let particles: Particle[] = [];
    let raf = 0;
    let t = 0; // 0 = ball, 1 = photo
    let start: number | null = null;
    let disposed = false;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onload = () => {
      if (disposed) return;
      // Sample the photo on a downscaled offscreen canvas.
      const sampleW = 82;
      const ratio = img.height / img.width;
      const sampleH = Math.round(sampleW * ratio);
      const off = document.createElement("canvas");
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = octx.getImageData(0, 0, sampleW, sampleH).data;

      // Photo is drawn into a square box; scale to cover.
      const scale = box / sampleW;
      const photoW = sampleW * scale;
      const photoH = sampleH * scale;
      const ox = cx - photoW / 2;
      const oy = cy - photoH / 2;
      const dot = Math.max(1.4, scale * 0.62);
      const ballR = box * 0.42;

      const next: Particle[] = [];
      for (let y = 0; y < sampleH; y++) {
        for (let x = 0; x < sampleW; x++) {
          const idx = (y * sampleW + x) * 4;
          const a = data[idx + 3];
          if (a < 24) continue;
          const pr = data[idx];
          const pg = data[idx + 1];
          const pb = data[idx + 2];

          // Ball position — uniform disc, sqrt for even density.
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.sqrt(Math.random()) * ballR;
          const bx = cx + Math.cos(ang) * rad;
          const by = cy + Math.sin(ang) * rad;

          // Ball colour — blend of two palette stops by angle.
          const seg = (ang / (Math.PI * 2)) * PALETTE.length;
          const i0 = Math.floor(seg) % PALETTE.length;
          const i1 = (i0 + 1) % PALETTE.length;
          const f = seg - Math.floor(seg);
          const c0 = PALETTE[i0];
          const c1 = PALETTE[i1];
          const br = c0[0] + (c1[0] - c0[0]) * f;
          const bg = c0[1] + (c1[1] - c0[1]) * f;
          const bb = c0[2] + (c1[2] - c0[2]) * f;

          // Scatter — outward bulge peaking mid-transition.
          const sAng = Math.random() * Math.PI * 2;
          const sm = 10 + Math.random() * pad * 0.9;

          next.push({
            bx,
            by,
            px: ox + x * scale,
            py: oy + y * scale,
            br,
            bg,
            bb,
            pr,
            pg,
            pb,
            sx: Math.cos(sAng),
            sy: Math.sin(sAng),
            sm,
            dot,
          });
        }
      }
      particles = next;
      raf = requestAnimationFrame(loop);
    };

    function loop(ts: number) {
      if (disposed) return;
      if (start === null) start = ts;
      const time = (ts - start) / 1000;

      // Ease t toward hover target.
      const target = hoverRef.current ? 1 : 0;
      t += (target - t) * 0.07;
      const e = easeInOut(Math.min(Math.max(t, 0), 1));
      const bulge = Math.sin(e * Math.PI); // 0→1→0

      ctx!.clearRect(0, 0, cssW, cssH);

      // Gentle rotation of the ball while at rest.
      const rot = time * 0.18 * (1 - e);
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      // subtle breathing scale of the orb
      const breathe = 1 + Math.sin(time * 0.9) * 0.02 * (1 - e);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // rotate ball position around centre
        const rx = (p.bx - cx) * cos - (p.by - cy) * sin;
        const ry = (p.bx - cx) * sin + (p.by - cy) * cos;
        const ballX = cx + rx * breathe;
        const ballY = cy + ry * breathe;

        const x = ballX + (p.px - ballX) * e + p.sx * p.sm * bulge;
        const y = ballY + (p.py - ballY) * e + p.sy * p.sm * bulge;

        const r = p.br + (p.pr - p.br) * e;
        const g = p.bg + (p.pg - p.bg) * e;
        const b = p.bb + (p.pb - p.bb) * e;
        const alpha = 0.55 + 0.45 * e - bulge * 0.15;

        ctx!.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${alpha})`;
        const d = p.dot * (1 + bulge * 0.4);
        ctx!.fillRect(x, y, d, d);
      }

      raf = requestAnimationFrame(loop);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
    };
  }, [src, size, reduced]);

  const pad = size * 0.28;

  return (
    <div
      className={className}
      style={{ width: size + pad * 2, height: size + pad * 2 }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onClick={() => setHovered((v) => !v)}
    >
      {reduced ? (
        // Reduced motion: simple photo cross-fade, no particles.
        <div className="relative h-full w-full">
          <div
            className="absolute inset-0 rounded-full opacity-90 blur-[1px] transition-opacity duration-500"
            style={{
              opacity: hovered ? 0 : 0.9,
              background:
                "conic-gradient(from 120deg, #c9c5ff, #6ea8fe, #86d7b9, #f5d98b, #c9c5ff)",
              maskImage:
                "radial-gradient(circle at 50% 50%, black 40%, transparent 68%)",
              WebkitMaskImage:
                "radial-gradient(circle at 50% 50%, black 40%, transparent 68%)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={caption ?? "Portrait"}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl object-cover transition-opacity duration-500"
            style={{ width: size, height: size, opacity: hovered ? 1 : 0 }}
          />
        </div>
      ) : (
        <canvas ref={canvasRef} className="h-full w-full" aria-label={caption} />
      )}
    </div>
  );
}
