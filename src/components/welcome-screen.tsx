"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Renderer, Camera, Geometry, Program, Mesh } from "ogl";
import { Download, ChevronDown } from "lucide-react";

const COLORS = ["#ffffff", "#e8e6e3", "#f0efe9", "#dcd9d4"];

function hexToRgb(hex: string) {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const int = parseInt(hex, 16);
  return [(int >> 16) & 255, ((int >> 8) & 255), int & 255].map(
    (v) => v / 255
  );
}

const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec4 random;
  attribute vec3 color;
  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uSpread;
  uniform float uBaseSize;
  uniform float uSizeRandomness;
  varying vec4 vRandom;
  varying vec3 vColor;
  void main() {
    vRandom = random;
    vColor = color;
    vec3 pos = position * uSpread;
    pos.z *= 10.0;
    vec4 mPos = modelMatrix * vec4(pos, 1.0);
    float t = uTime;
    mPos.x += sin(t * random.z + 6.28 * random.w) * mix(0.1, 1.5, random.x);
    mPos.y += sin(t * random.y + 6.28 * random.x) * mix(0.1, 1.5, random.w);
    mPos.z += sin(t * random.w + 6.28 * random.y) * mix(0.1, 1.5, random.z);
    vec4 mvPos = viewMatrix * mPos;
    if (uSizeRandomness == 0.0) {
      gl_PointSize = uBaseSize;
    } else {
      gl_PointSize = (uBaseSize * (1.0 + uSizeRandomness * (random.x - 0.5))) / length(mvPos.xyz);
    }
    gl_Position = projectionMatrix * mvPos;
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uAlpha;
  varying vec4 vRandom;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord.xy;
    float d = length(uv - vec2(0.5));
    float circle = smoothstep(0.5, 0.4, d) * 0.85;
    gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), circle * uAlpha);
  }
`;

function useWelcomeParticles(containerRef: React.RefObject<HTMLDivElement | null>, visible: boolean) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !visible) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderer = new Renderer({ dpr, depth: false, alpha: true });
    const gl = renderer.gl;
    container.appendChild(gl.canvas);
    gl.clearColor(0, 0, 0, 0);

    const camera = new Camera(gl, { fov: 15 });
    camera.position.set(0, 0, 20);

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.perspective({ aspect: gl.canvas.width / gl.canvas.height });
    };
    window.addEventListener("resize", resize);
    resize();

    const count = 400;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      let x: number, y: number, z: number, len: number;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        z = Math.random() * 2 - 1;
        len = x * x + y * y + z * z;
      } while (len > 1 || len === 0);
      const r = Math.cbrt(Math.random());
      positions.set([x * r, y * r, z * r], i * 3);
      randoms.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
      const col = hexToRgb(COLORS[Math.floor(Math.random() * COLORS.length)]);
      colors.set(col, i * 3);
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: positions },
      random: { size: 4, data: randoms },
      color: { size: 3, data: colors },
    });

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uSpread: { value: 10 },
        uBaseSize: { value: 140 * dpr },
        uSizeRandomness: { value: 1 },
        uAlpha: { value: 1 },
      },
      transparent: true,
      depthTest: false,
    });

    const mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });

    let raf: number;
    let last = performance.now();
    let elapsed = 0;
    const speed = 0.12;

    const update = (t: number) => {
      raf = requestAnimationFrame(update);
      const delta = t - last;
      last = t;
      elapsed += delta * speed;
      program.uniforms.uTime.value = elapsed * 0.001;
      mesh.rotation.x = Math.sin(elapsed * 0.0002) * 0.1;
      mesh.rotation.y = Math.cos(elapsed * 0.0005) * 0.15;
      mesh.rotation.z += 0.01 * speed;
      renderer.render({ scene: mesh, camera });
    };
    raf = requestAnimationFrame(update);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
      if (container.contains(gl.canvas)) container.removeChild(gl.canvas);
    };
  }, [visible, containerRef]);
}

export function WelcomeScreen({
  onDismiss,
}: {
  onDismiss: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const scrollAccum = useRef(0);

  useWelcomeParticles(containerRef, visible);

  const dismiss = useCallback(() => {
    setExiting(true);
    setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, 800);
  }, [onDismiss]);

  // Lock body scroll and stop Lenis while welcome is visible
  useEffect(() => {
    const prev = document.body.style.overflow;
    const htmlPrev = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    // Stop Lenis if running
    const lenisRoot = document.querySelector("[data-lenis-root]") as HTMLElement | null;
    if (lenisRoot) {
      lenisRoot.style.pointerEvents = "none";
    }

    return () => {
      document.body.style.overflow = prev;
      document.documentElement.style.overflow = htmlPrev;
      if (lenisRoot) {
        lenisRoot.style.pointerEvents = "";
      }
    };
  }, []);

  // Listen for scroll / wheel to dismiss — user scrolls down, welcome slides up
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (exiting) return;
      e.preventDefault();
      scrollAccum.current += e.deltaY;
      if (scrollAccum.current > 80) {
        dismiss();
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (exiting) return;
      // detect downward swipe
      if (e.touches.length === 1) {
        const dy = e.touches[0].clientY;
        if (dy < window.innerHeight * 0.7) {
          scrollAccum.current += 10;
          if (scrollAccum.current > 60) {
            dismiss();
          }
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [dismiss, exiting]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
        >
          {/* Particle canvas */}
          <div
            ref={containerRef}
            className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse at center, #111118 0%, #06060a 100%)" }}
          />

          {/* Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)]" />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={exiting ? { opacity: 0, y: -30 } : { opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="flex flex-col items-center gap-6"
            >
              <motion.span
                initial={{ opacity: 0, letterSpacing: "0.5em" }}
                animate={{ opacity: 1, letterSpacing: "0.2em" }}
                transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
                className="font-mono text-[clamp(3rem,10vw,8rem)] font-light uppercase tracking-[0.2em] text-white/90"
                style={{ textShadow: "0 0 120px rgba(255,255,255,0.2)" }}
              >
                Welcome
              </motion.span>
              <motion.p
                initial={{ opacity: 0, scale: 0.95 }}
                animate={exiting ? { opacity: 0, scale: 1.02 } : { opacity: 1, scale: 1 }}
                transition={{ duration: 1.5, delay: 0.6, ease: "easeOut" }}
                className="text-lg font-light tracking-wide text-white/40"
              >
                Zoe&apos;s Space
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={exiting ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 1, delay: 1.8 }}
              className="flex items-center gap-3"
            >
              <button
                onClick={dismiss}
                className="group relative rounded-full px-8 py-3 text-sm text-white/70 transition-all duration-500 hover:text-white"
              >
                <span className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur transition-all duration-500 group-hover:border-white/20 group-hover:bg-white/[0.06]" />
                <span className="relative">进入</span>
              </button>
              <a
                href="/resume.pdf"
                download
                className="group relative inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm text-white/70 transition-all duration-500 hover:text-white"
              >
                <span className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur transition-all duration-500 group-hover:border-white/20 group-hover:bg-white/[0.06]" />
                <Download className="relative h-4 w-4" strokeWidth={1.5} />
                <span className="relative">Resume</span>
              </a>
            </motion.div>

            {/* Scroll hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 2.4 }}
              className="flex flex-col items-center gap-2"
            >
              <motion.span
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <ChevronDown className="h-5 w-5 text-white/25" strokeWidth={1.5} />
              </motion.span>
              <span className="font-mono text-xs text-white/20 tracking-[0.2em]">
                下滑进入
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}