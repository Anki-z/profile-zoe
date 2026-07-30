"use client";

import { useState, useCallback } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import type { Project } from "@/lib/content";
import { accentTint, accentSolid } from "@/lib/accents";

function StackCard({ project, onClick }: { project: Project; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className="flex h-80 w-60 cursor-pointer flex-col overflow-hidden rounded-[28px] sm:h-96 sm:w-72"
      style={{
        background: "rgba(25,25,38,0.92)",
        backdropFilter: "blur(24px) saturate(120%)",
        WebkitBackdropFilter: "blur(24px) saturate(120%)",
        border: "1px solid rgba(255,255,255,0.12)",
        boxShadow: "0 12px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
        transformOrigin: "center center",
        transform: "translateZ(0)",
      }}
    >
      <div className="relative h-48 w-full overflow-hidden sm:h-56" style={{ background: accentTint[project.accent] }}>
        {project.image ? (
          <img src={project.image} alt={project.name} className="h-full w-full object-cover" width="288" height="224" loading="eager" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Play className="h-12 w-12" style={{ color: accentSolid[project.accent] }} strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-center gap-1 px-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">{project.timeline}</span>
        <h4 className="text-base font-medium text-white/85">{project.name}</h4>
        <span className="text-xs text-white/35">{project.role}</span>
      </div>
    </div>
  );
}

const spring = { type: "spring" as const, stiffness: 260, damping: 24, mass: 0.8 };

export function ProjectStack({
  projects,
  onCardClick,
  onDetailClick,
  cardDistance = 70,
  verticalDistance = 100,
  direction = "right",
}: {
  projects: Project[];
  onCardClick?: (project: Project) => void;
  onDetailClick?: (project: Project) => void;
  cardDistance?: number;
  verticalDistance?: number;
  direction?: "left" | "right";
}) {
  const [order, setOrder] = useState(projects.map((_, i) => i));

  const bringToFront = useCallback((targetIdx: number) => {
    setOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(targetIdx, 1);
      next.unshift(moved);
      return next;
    });
  }, []);

  const total = order.length;
  const sign = direction === "left" ? -1 : 1;

  return (
    <div className="relative flex items-center justify-center" style={{ width: 460, height: 600, perspective: 900 }}>
      {order.map((origIdx, queuePos) => {
        const project = projects[origIdx];
        const isFront = queuePos === 0;
        const tx = sign * queuePos * cardDistance;
        const ty = queuePos * verticalDistance;
        const tz = -queuePos * cardDistance * 1.5;
        const dir = origIdx % 2 === 0 ? 1 : -1;
        const rotZ = dir * (1.5 + (origIdx % 3) * 0.7);
        const scaleVal = 1 - queuePos * 0.03;

        return (
          <motion.div
            key={project.id}
            className="absolute cursor-pointer"
            animate={{ x: tx, y: ty, rotateZ: rotZ, scale: scaleVal, zIndex: total - queuePos }}
            transition={spring}
            style={{ transform: `translateZ(${tz}px)`, transformOrigin: "center center" }}
            onClick={() => {
              if (isFront) {
                if (onCardClick) onCardClick(project);
                if (onDetailClick) onDetailClick(project);
              } else {
                bringToFront(queuePos);
                if (onCardClick) onCardClick(project);
              }
            }}
          >
            <StackCard project={project} />
          </motion.div>
        );
      })}
    </div>
  );
}
