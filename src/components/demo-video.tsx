"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { accentTint, accentSolid } from "@/lib/accents";
import type { Accent } from "@/lib/content";

/**
 * Product demo video. If `src` is provided and loads, it plays muted
 * on loop. Otherwise it shows an elegant animated placeholder so the
 * layout never looks broken before real footage is dropped in.
 */
export function DemoVideo({
  src,
  accent,
  className,
}: {
  src?: string;
  accent: Accent;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (src && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [src]);

  const showPlaceholder = !src || failed;

  return (
    <div
      className={className}
      style={{
        background: showPlaceholder ? accentTint[accent] : "#000",
      }}
    >
      {showPlaceholder ? (
        <div className="relative grid h-full w-full place-items-center overflow-hidden">
          {/* soft moving wash */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(60% 60% at 30% 20%, ${accentTint[accent]}, transparent 70%)`,
            }}
          />
          <div className="relative flex flex-col items-center gap-3 text-center">
            <span
              className="grid h-14 w-14 place-items-center rounded-full"
              style={{
                background: "rgba(10,10,15,0.7)",
                border: `1px solid ${accentSolid[accent]}`,
              }}
            >
              <Play
                className="h-5 w-5 translate-x-0.5"
                style={{ color: accentSolid[accent] }}
                strokeWidth={1.5}
              />
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
              演示视频 · 即将上线
            </span>
          </div>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          controls
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
