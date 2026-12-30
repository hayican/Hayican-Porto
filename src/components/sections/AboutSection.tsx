"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Download } from "lucide-react";
import { profile, stackItems } from "@/data/profile";
import { sceneMotion, setSceneUIState } from "@/lib/sceneState";
import { useSceneUI } from "@/components/ui/useSceneUI";

gsap.registerPlugin(ScrollTrigger);

const LEFT_LINES = [
  "I'M HAYICAN, A SOFTWARE DEVELOPER",
  "BUILDING FULLSTACK WEB AND MOBILE",
  "PRODUCTS FROM SCRATCH. IN TEAM",
  "PROJECTS, I STEP IN AS THE FRONTEND",
  "DEVELOPER — TURNING COMPLEX IDEAS",
  "INTO FAST, SHARP INTERFACES.",
];

const RIGHT_LINES = [
  "I FOCUS ON INTERACTIVE UI, SMOOTH",
  "MOTION, AND CLEAN ARCHITECTURE THAT",
  "STAYS FAST UNDER REAL TRAFFIC.",
  "FROM INTERFACE DESIGN TO BACKEND",
  "LOGIC AND LAUNCH, I SHIP SOFTWARE",
  "BUILT TO HOLD UP IN PRODUCTION.",
];

const STATEMENT_LEFT = LEFT_LINES.join(" ");
const STATEMENT_RIGHT = RIGHT_LINES.join(" ");

const DESKTOP_BREAKPOINT = 1024;
// ~35px center-to-center at 900px viewport height around ny = 0
const LINE_NY_STEP = 0.084;
const NY_LIMIT = 1.35;

// Vertical meridians bowing outward from center (viewBox 1440x900)
const MERIDIAN_X = [120, 270, 420, 570, 720, 870, 1020, 1170, 1320];
// Horizontal parallels bowing toward top/bottom poles
const PARALLEL_Y = [90, 210, 330, 450, 570, 690, 810];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function applySphericalBeat(
  elements: NodeListOf<HTMLElement>,
  beatProgress: number,
  sideSign: 1 | -1
) {
  const count = elements.length;
  const halfSpan = ((count - 1) / 2) * LINE_NY_STEP;
  const groupNy = -1.6 + clamp(beatProgress, 0, 1) * 3.2;

  for (let i = 0; i < count; i++) {
    const el = elements[i];
    const ny = groupNy + (halfSpan - i * LINE_NY_STEP);
    const absNy = Math.abs(ny);

    if (absNy >= NY_LIMIT) {
      el.style.opacity = "0";
      continue;
    }

    const clampedNy = clamp(ny, -NY_LIMIT, NY_LIMIT);
    const yVh = -Math.sin(clampedNy * 1.05) * 44;
    const xVw = sideSign * (1 - Math.cos(clampedNy * 1.1)) * 7;
    const rotateX = -clampedNy * 36;
    const rotateY = sideSign * 14;
    const zPx = -(clampedNy * clampedNy) * 140;
    const scale = 1 - Math.min(clampedNy * clampedNy, 1.4) * 0.18;
    const opacity =
      absNy <= 0.95 ? 1 : Math.max(0, 1 - (absNy - 0.95) / (NY_LIMIT - 0.95));

    el.style.opacity = opacity.toFixed(3);
    el.style.transform = `translate3d(${xVw.toFixed(3)}vw, ${yVh.toFixed(3)}vh, ${zPx.toFixed(1)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY}deg) scale(${scale.toFixed(3)})`;
  }
}

export function AboutSection() {
  const { reducedMotion, hoveredStackId, aboutVortexActive, theme } =
    useSceneUI();
  const isLight = theme === "light";
  const editorialShadow = isLight
    ? ""
    : "[text-shadow:0_6px_28px_rgba(6,17,25,0.85)]";
  const resumeHref = profile.resumeUrl?.trim();

  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const leftStatementRef = useRef<HTMLDivElement>(null);
  const rightStatementRef = useRef<HTMLDivElement>(null);
  const resumeCtaRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: -9999, y: -9999 });

  const [isDesktop, setIsDesktop] = useState(false);
  const [selectedStackId, setSelectedStackId] = useState<string>(
    stackItems[0]?.id ?? "",
  );

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= DESKTOP_BREAKPOINT);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const enableChoreography = isDesktop && !reducedMotion;

  useEffect(() => {
    if (!enableChoreography) {
      sceneMotion.aboutProgress = 0;
      sceneMotion.aboutSpin = 0;
      sceneMotion.aboutVortex = 0;
      setSceneUIState({ aboutVortexActive: false, hoveredStackId: null });
      return;
    }

    const sectionEl = sectionRef.current;
    const titleEl = titleRef.current;
    const leftEl = leftStatementRef.current;
    const rightEl = rightStatementRef.current;
    if (!sectionEl || !titleEl || !leftEl || !rightEl) return;

    const ctx = gsap.context(() => {
      const leftLines = leftEl.querySelectorAll<HTMLElement>(
        ".about-line-left"
      );
      const rightLines = rightEl.querySelectorAll<HTMLElement>(
        ".about-line-right"
      );

      gsap.set(titleEl, { opacity: 0, y: 28 });
      applySphericalBeat(leftLines, 0, 1);
      applySphericalBeat(rightLines, 0, -1);
      if (resumeCtaRef.current) {
        gsap.set(resumeCtaRef.current, { opacity: 0, y: 18 });
      }

      const proxy = { spin: 0, leftBeat: 0, rightBeat: 0, vortex: 0 };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          onUpdate: (self) => {
            sceneMotion.aboutProgress = self.progress;
            setSceneUIState({ aboutVortexActive: proxy.vortex > 0.15 });
          },
          onLeave: () => {
            sceneMotion.aboutProgress = 0;
            sceneMotion.aboutVortex = 0;
            setSceneUIState({
              aboutVortexActive: false,
              hoveredStackId: null,
            });
          },
          onLeaveBack: () => {
            sceneMotion.aboutProgress = 0;
            sceneMotion.aboutSpin = 0;
            sceneMotion.aboutVortex = 0;
            setSceneUIState({
              aboutVortexActive: false,
              hoveredStackId: null,
            });
          },
        },
      });

      // Beat 1 (0.00 -> 0.30): 3D H spins 360 deg & shrinks; title rises, then scrolls into top edge blur
      tl.to(
        proxy,
        {
          spin: 1,
          duration: 0.22,
          ease: "power2.inOut",
          onUpdate: () => {
            sceneMotion.aboutSpin = proxy.spin;
          },
        },
        0
      );
      tl.to(
        titleEl,
        {
          opacity: 1,
          y: 0,
          duration: 0.12,
          ease: "power3.out",
        },
        0.04
      );
      tl.to(
        titleEl,
        {
          opacity: 0,
          y: "-18vh",
          duration: 0.1,
          ease: "power2.in",
        },
        0.2
      );

      // Beat 2 (0.16 -> 0.56): Left statement spherical barrel-warp scroll hugging left contour of 3D H
      tl.to(
        proxy,
        {
          leftBeat: 1,
          duration: 0.4,
          ease: "none",
          onUpdate: () => applySphericalBeat(leftLines, proxy.leftBeat, 1),
        },
        0.16
      );

      // Beat 3 (0.44 -> 0.82): Right statement spherical barrel-warp scroll hugging right contour of 3D H
      tl.to(
        proxy,
        {
          rightBeat: 1,
          duration: 0.38,
          ease: "none",
          onUpdate: () => applySphericalBeat(rightLines, proxy.rightBeat, -1),
        },
        0.44
      );

      // Beat 4 (0.74 -> 0.92): Brief 3D Tech Stack Vortex spiral before Work
      tl.to(
        proxy,
        {
          vortex: 1,
          duration: 0.15,
          ease: "power2.out",
          onUpdate: () => {
            sceneMotion.aboutVortex = proxy.vortex;
            setSceneUIState({ aboutVortexActive: proxy.vortex > 0.15 });
          },
        },
        0.74
      );
      if (resumeCtaRef.current) {
        tl.to(
          resumeCtaRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.1,
            ease: "power2.out",
          },
          0.77
        );
      }
      tl.to(
        proxy,
        {
          vortex: 0.98,
          duration: 0.03,
          onUpdate: () => {
            sceneMotion.aboutVortex = proxy.vortex;
            setSceneUIState({ aboutVortexActive: proxy.vortex > 0.15 });
          },
        },
        0.89
      );
    }, sectionEl);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      sceneMotion.aboutProgress = 0;
      sceneMotion.aboutSpin = 0;
      sceneMotion.aboutVortex = 0;
      setSceneUIState({ aboutVortexActive: false, hoveredStackId: null });
    };
  }, [enableChoreography]);

  const hoveredStack = hoveredStackId
    ? stackItems.find((item) => item.id === hoveredStackId) ?? null
    : null;
  const selectedMobileStack =
    stackItems.find((item) => item.id === selectedStackId) ?? stackItems[0];

  useEffect(() => {
    if (!enableChoreography || !aboutVortexActive) return;

    const positionTooltip = (clientX: number, clientY: number) => {
      const el = tooltipRef.current;
      if (!el) return;
      const w = el.offsetWidth || 288;
      const h = el.offsetHeight || 104;
      const x =
        clientX > window.innerWidth - 320
          ? Math.max(12, clientX - 18 - w)
          : clientX + 18;
      const y =
        clientY > window.innerHeight - 140
          ? Math.max(12, clientY - 14 - h)
          : clientY + 14;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    if (pointerRef.current.x >= 0) {
      positionTooltip(pointerRef.current.x, pointerRef.current.y);
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      positionTooltip(e.clientX, e.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [enableChoreography, aboutVortexActive, hoveredStackId]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className={
        enableChoreography
          ? "pointer-events-none relative min-h-[340vh] scroll-mt-24 bg-transparent"
          : "pointer-events-auto relative z-10 scroll-mt-24 border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/95 px-[clamp(1.25rem,3vw,2.75rem)] py-24"
      }
    >
      {enableChoreography ? (
        <>
          {/* Desktop GSAP ScrollTrigger Sticky Stage around centered 3D H */}
          <div
            className="pointer-events-none sticky top-0 flex h-[100svh] w-full flex-col items-center justify-between overflow-hidden px-[clamp(1.25rem,3vw,2.75rem)] pt-16 pb-20"
            style={{ perspective: "1100px" }}
          >
          {/* Faint curved spherical/fisheye barrel grid */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          >
            <defs>
              <radialGradient id="about-grid-fade" cx="50%" cy="50%" r="54%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="68%" stopColor="white" stopOpacity="0.55" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id="about-grid-mask">
                <rect width="1440" height="900" fill="url(#about-grid-fade)" />
              </mask>
            </defs>
            <g
              mask="url(#about-grid-mask)"
              fill="none"
              stroke={
                isLight ? "rgba(16, 44, 64, 0.09)" : "rgba(247, 250, 252, 0.05)"
              }
              strokeWidth="1"
            >
              {MERIDIAN_X.map((x) => {
                const offset = (x - 720) * 0.28;
                return (
                  <path
                    key={`m-${x}`}
                    d={`M ${x} 0 Q ${720 + (x - 720) + offset} 450 ${x} 900`}
                  />
                );
              })}
              {PARALLEL_Y.map((y) => {
                const offset = (y - 450) * 0.24;
                return (
                  <path
                    key={`p-${y}`}
                    d={`M 0 ${y} Q 720 ${y + offset} 1440 ${y}`}
                  />
                );
              })}
            </g>
          </svg>

          {/* Beat 1: Title above 3D H */}
          <div
            ref={titleRef}
            className="relative z-20 mx-auto max-w-3xl text-center will-change-transform"
          >
            <h2
              id="about-heading"
              className={[
                "font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-none tracking-[-0.03em] uppercase text-[var(--text-primary)]",
                editorialShadow,
              ].join(" ")}
            >
              ABOUT
            </h2>
          </div>

          {/* Beat 2: Left editorial statement, spherical barrel-warp lines */}
          <div
            ref={leftStatementRef}
            aria-label={STATEMENT_LEFT}
            className="pointer-events-none absolute top-1/2 left-[clamp(1.25rem,3vw,3.25rem)] z-20 w-[35vw]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {LEFT_LINES.map((line) => (
              <span
                key={line}
                className={[
                  "about-line-left absolute top-0 right-0 -translate-y-1/2 whitespace-nowrap text-right font-sans text-[clamp(0.8rem,1.22vw,1.45rem)] font-semibold leading-none tracking-[-0.015em] uppercase text-[var(--text-primary)] will-change-transform",
                  editorialShadow,
                ].join(" ")}
              >
                {line}
              </span>
            ))}
          </div>

          {/* Beat 3: Right editorial statement, spherical barrel-warp lines */}
          <div
            ref={rightStatementRef}
            aria-label={STATEMENT_RIGHT}
            className="pointer-events-none absolute top-1/2 right-[clamp(1.25rem,3vw,3.25rem)] z-20 w-[35vw]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {RIGHT_LINES.map((line) => (
              <span
                key={line}
                className={[
                  "about-line-right absolute top-0 left-0 -translate-y-1/2 whitespace-nowrap text-left font-sans text-[clamp(0.8rem,1.22vw,1.45rem)] font-semibold leading-none tracking-[-0.015em] uppercase text-[var(--text-primary)] will-change-transform",
                  editorialShadow,
                ].join(" ")}
              >
                {line}
              </span>
            ))}
          </div>

          </div>

          {/* Cursor-following Stack Preview Tooltip (fixed z-40 above ViewportEdgeBlur) */}
          <div
            ref={tooltipRef}
            role="status"
            aria-live="polite"
            className={[
              "pointer-events-none fixed top-0 left-0 z-40 w-max max-w-xs rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-4 py-3 shadow-lg backdrop-blur-md transition-opacity duration-150 will-change-transform",
              hoveredStack ? "opacity-100" : "opacity-0",
            ].join(" ")}
          >
            {hoveredStack ? (
              <>
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-sm font-bold tracking-[-0.02em] uppercase text-[var(--text-primary)]">
                    {hoveredStack.name}
                  </span>
                  <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-muted)]">
                    {hoveredStack.category}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-[var(--text-secondary)]">
                  {hoveredStack.focus}
                </p>
              </>
            ) : null}
          </div>

          {/* Optional config-gated Resume CTA */}
          {resumeHref ? (
            <div
              ref={resumeCtaRef}
              className="pointer-events-none fixed inset-x-0 bottom-8 z-40 flex justify-center px-5 will-change-transform"
            >
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="pointer-events-auto inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--border-accent)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            </div>
          ) : null}
        </>
      ) : (
        /* Mobile (< 1024px) & Reduced-Motion Editorial Fallback (no boxes) */
        <div className="mx-auto max-w-3xl space-y-12 overflow-x-clip">
          <h2
            id="about-heading"
            className="font-display text-[clamp(2rem,6vw,3rem)] font-bold leading-[1.04] tracking-[-0.03em] uppercase text-[var(--text-primary)]"
          >
            ABOUT
          </h2>

          <div className="space-y-8">
            <p className="font-sans text-lg font-semibold leading-[1.18] tracking-[-0.015em] uppercase text-[var(--text-primary)] sm:text-xl">
              {STATEMENT_LEFT}
            </p>
            <p className="font-sans text-lg font-semibold leading-[1.18] tracking-[-0.015em] uppercase text-[var(--text-primary)] sm:text-xl">
              {STATEMENT_RIGHT}
            </p>
          </div>

          <div className="space-y-4 border-t border-[var(--border-subtle)] pt-8">
            <div
              role="group"
              aria-label="Technologies"
              className="flex flex-wrap gap-2"
            >
              {stackItems.map((item) => {
                const isSelected = selectedMobileStack?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedStackId(item.id)}
                    className={[
                      "inline-flex min-h-11 items-center rounded-full border px-3.5 font-mono text-xs transition-colors duration-200",
                      isSelected
                        ? isLight
                          ? "border-[var(--border-accent)] bg-[var(--accent-lime)] text-[var(--accent-lime-text)]"
                          : "border-[var(--border-accent)] bg-[var(--bg-surface-hover)] text-[var(--accent-lime)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)] hover:border-[var(--border-strong)]",
                    ].join(" ")}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            {selectedMobileStack ? (
              <div
                aria-live="polite"
                className="space-y-1 border-t border-[var(--border-subtle)] pt-4"
              >
                <div className="flex items-center gap-3">
                  <span className="font-display text-base font-bold uppercase text-[var(--text-primary)]">
                    {selectedMobileStack.name}
                  </span>
                  <span
                    className={[
                      "font-mono text-xs tracking-[0.12em] uppercase",
                      isLight
                        ? "text-[var(--text-muted)]"
                        : "text-[var(--accent-lime)]",
                    ].join(" ")}
                  >
                    {selectedMobileStack.category}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {selectedMobileStack.focus}
                </p>
              </div>
            ) : null}
          </div>

          {resumeHref ? (
            <div>
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--border-accent)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
