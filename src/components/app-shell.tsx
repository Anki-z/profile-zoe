"use client";

import { useState, useEffect } from "react";
import { WelcomeScreen } from "@/components/welcome-screen";
import { Particles } from "@/components/particles";
import { CursorField } from "@/components/cursor-field";
import { SmoothScroll } from "@/components/smooth-scroll";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [showWelcome, setShowWelcome] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setShowWelcome(true);
    setReady(true);
  }, []);

  const handleDismiss = () => {
    setShowWelcome(false);
  };

  if (!ready) return null;

  return (
    <>
      {showWelcome && <WelcomeScreen onDismiss={handleDismiss} />}

      <Particles
        particleCount={300}
        particleSpread={10}
        speed={0.08}
        particleBaseSize={120}
        moveParticlesOnHover={true}
        particleHoverFactor={0.3}
        alphaParticles={true}
        sizeRandomness={1}
        disableRotation={false}
      />
      <CursorField />
      <div style={showWelcome ? { overflow: "hidden", height: "100vh", pointerEvents: "none" } : undefined}>
        <SmoothScroll>{children}</SmoothScroll>
      </div>
    </>
  );
}
