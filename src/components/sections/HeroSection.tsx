"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/data/profile";
import { useSceneUI } from "@/components/ui/useSceneUI";

// Curved meridians and parallels matching AboutSection (viewBox 1440x900)
const MERIDIAN_X = [120, 270, 420, 570, 720, 870, 1020, 1170, 1320];
const PARALLEL_Y = [90, 210, 330, 450, 570, 690, 810];

const DESKTOP_MIN_WIDTH = 768;
const GRID_SHIFT_PX = 14;
const GLOW_SHIFT_PX = 90;
const DAMP = 0.08;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function HeroSection() {
  const { reducedMotion } = useSceneUI();
  const gridRef = useRef<SVGSVGElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const coordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const gridEl = gridRef.current;
    const glowEl = glowRef.current;
    if (reducedMotion || window.innerWidth < DESKTOP_MIN_WIDTH) {
      if (gridEl) gridEl.style.transform = "scale(1.06)";
      if (glowEl) glowEl.style.transform = "translate3d(-50%, -50%, 0)";
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const applyTransforms = () => {
      if (gridEl) {
        gridEl.style.transform = `translate3d(${(-curX * GRID_SHIFT_PX).toFixed(2)}px, ${(-curY * GRID_SHIFT_PX).toFixed(2)}px, 0) scale(1.06)`;
      }
      if (glowEl) {
        glowEl.style.transform = `translate3d(calc(-50% + ${(curX * GLOW_SHIFT_PX).toFixed(2)}px), calc(-50% + ${(curY * GLOW_SHIFT_PX).toFixed(2)}px), 0)`;
      }
    };

    const tick = () => {
      curX += (targetX - curX) * DAMP;
      curY += (targetY - curY) * DAMP;
      applyTransforms();

      if (Math.abs(targetX - curX) < 0.001 && Math.abs(targetY - curY) < 0.001) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (coordRef.current) {
        const px = String(Math.max(0, Math.round(e.clientX))).padStart(4, "0");
        const py = String(Math.max(0, Math.round(e.clientY))).padStart(4, "0");
        coordRef.current.textContent = `X ${px} · Y ${py}`;
      }

      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      targetX = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      targetY = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applyTransforms();
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="pointer-events-none relative flex min-h-[100svh] flex-col items-center justify-end bg-transparent px-[clamp(1.25rem,3vw,2.75rem)] pt-24 pb-24"
    >
      {/* Subtle reactive spherical grid + soft ambient glow (sits above opaque WebGL canvas, below edge blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        <div
          ref={glowRef}
          className="absolute top-1/2 left-1/2 hidden h-[38rem] w-[38rem] rounded-full blur-3xl will-change-transform md:block"
          style={{
            transform: "translate3d(-50%, -50%, 0)",
            background:
              "radial-gradient(circle, rgba(203, 255, 0, 0.09) 0%, rgba(16, 44, 64, 0.04) 48%, transparent 74%)",
          }}
        />

        <svg
          ref={gridRef}
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="hidden h-full w-full will-change-transform md:block"
          style={{ transform: "scale(1.06)" }}
        >
          <defs>
            <radialGradient id="hero-grid-fade" cx="50%" cy="50%" r="54%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="68%" stopColor="white" stopOpacity="0.55" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <mask id="hero-grid-mask">
              <rect width="1440" height="900" fill="url(#hero-grid-fade)" />
            </mask>
          </defs>
          <g
            mask="url(#hero-grid-mask)"
            fill="none"
            stroke="rgba(16, 44, 64, 0.08)"
            strokeWidth="1"
          >
            {MERIDIAN_X.map((x) => {
              const offset = (x - 720) * 0.28;
              return (
                <path
                  key={`hm-${x}`}
                  d={`M ${x} 0 Q ${720 + (x - 720) + offset} 450 ${x} 900`}
                />
              );
            })}
            {PARALLEL_Y.map((y) => {
              const offset = (y - 450) * 0.24;
              return (
                <path
                  key={`hp-${y}`}
                  d={`M 0 ${y} Q 720 ${y + offset} 1440 ${y}`}
                />
              );
            })}
          </g>
        </svg>
      </div>

      {/* Visible on mobile; sr-only on desktop where HeroWordmark3D renders HAYICAN */}
      <h1
        id="hero-heading"
        className="relative z-10 text-center font-display text-[clamp(2.75rem,13vw,4.75rem)] font-extrabold leading-[0.9] tracking-[-0.04em] uppercase text-[var(--text-primary)] md:sr-only"
      >
        {profile.brandName}
      </h1>

      {/* Minimal bottom-edge micro-HUD (z-40 above ViewportEdgeBlur) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 px-[clamp(1.25rem,3vw,2.75rem)] pb-8 sm:pb-10">
        <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.14em] uppercase text-[#102C40]">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {!reducedMotion ? (
              <span className="absolute inset-0 animate-ping rounded-full bg-[#CBFF00] opacity-70" />
            ) : null}
            <span className="relative h-2 w-2 rounded-full bg-[#CBFF00] ring-2 ring-[#102C40]/20" />
          </span>
          <span>Available for work</span>
        </div>

        <span
          ref={coordRef}
          aria-hidden="true"
          className="hidden font-mono text-xs tabular-nums tracking-[0.12em] uppercase text-[#3B586D] md:flex"
        >
          X 0000 · Y 0000
        </span>
      </div>
    </section>
  );
}
