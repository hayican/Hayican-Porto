"use client";

import { useEffect, useState } from "react";
import { setSceneUIState } from "@/lib/sceneState";
import { useSceneUI } from "./useSceneUI";

const FALLBACK_TIMEOUT_MS = 2500;
const FADE_DURATION_MS = 500;

export function Preloader() {
  const { isLoaded, loadProgress, reducedMotion } = useSceneUI();
  const [fallbackDone, setFallbackDone] = useState(false);
  const [fallbackProgress, setFallbackProgress] = useState(0);
  const [unmounted, setUnmounted] = useState(false);

  const ready = isLoaded || fallbackDone;

  useEffect(() => {
    if (isLoaded) return;

    const start = performance.now();
    const tick = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(92, Math.round((elapsed / FALLBACK_TIMEOUT_MS) * 95));
      setFallbackProgress(pct);
    }, 60);

    // Release overlay if the 3D canvas is not mounted or WebGL takes too long.
    const timer = window.setTimeout(() => {
      setFallbackProgress(100);
      setFallbackDone(true);
      setSceneUIState({ loadProgress: 100, isLoaded: true });
    }, FALLBACK_TIMEOUT_MS);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(timer);
    };
  }, [isLoaded]);

  useEffect(() => {
    if (!ready) return;
    const delay = reducedMotion ? 0 : FADE_DURATION_MS;
    const timer = window.setTimeout(() => setUnmounted(true), delay);
    return () => window.clearTimeout(timer);
  }, [ready, reducedMotion]);

  if (unmounted) return null;

  const displayPercent = ready
    ? 100
    : Math.max(0, Math.min(100, Math.round(Math.max(loadProgress, fallbackProgress))));
  const formatted = String(displayPercent).padStart(2, "0");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio ${displayPercent}%`}
      className={[
        "fixed inset-0 z-50 flex flex-col justify-between bg-[var(--bg-void)] px-[clamp(1.25rem,3vw,2.75rem)] py-[clamp(1.25rem,3vw,2.75rem)]",
        reducedMotion
          ? ready
            ? "opacity-0 pointer-events-none"
            : "opacity-100"
          : "transition-opacity duration-500 ease-[var(--ease-architectural)]",
        ready ? "opacity-0 pointer-events-none" : "opacity-100",
      ].join(" ")}
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-sm font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
          HAYICAN
        </span>
        <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
          PORTFOLIO
        </span>
      </div>

      <div className="w-full space-y-4">
        <div className="flex items-end justify-between gap-4">
          <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
            Initializing
          </span>
          <span className="font-mono text-4xl font-medium tabular-nums tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
            {formatted}%
          </span>
        </div>

        <div className="h-[2px] w-full overflow-hidden bg-[var(--border-subtle)]">
          <div
            className="h-full bg-[var(--accent-lime)] transition-[width] duration-150 ease-out"
            style={{ width: `${displayPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
