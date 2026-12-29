"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Download } from "lucide-react";
import { profile } from "@/data/profile";
import { sceneMotion } from "@/lib/sceneState";
import { useSceneUI } from "@/components/ui/useSceneUI";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_LEFT =
  "I'M A SOFTWARE DEVELOPER WORKING ACROSS FULLSTACK WEB AND MOBILE DELIVERY. IN A TEAM I FOCUS ON FRONTEND ARCHITECTURE — DESIGN SYSTEMS, COMPLEX INTERACTION, ACCESSIBILITY, AND PERFORMANCE.";

const STATEMENT_RIGHT =
  "I CAN OWN THE BACKEND, DATA MODEL, AND RELEASE PIPELINE WHEN A PROJECT NEEDS END-TO-END EXECUTION. I CARE ABOUT CLEAR CODE BOUNDARIES AND SOFTWARE THAT HOLDS UP UNDER REAL USAGE.";

const DESKTOP_BREAKPOINT = 1024;

// Same 3-layer shadow structure lets GSAP interpolate chromatic edge warp without jumps.
const SHADOW_EDGE =
  "0 6px 28px rgba(6,17,25,0.85), -2px 0 0 rgba(203,255,0,0.48), 2px 0 0 rgba(95,209,223,0.48)";
const SHADOW_CRISP =
  "0 6px 28px rgba(6,17,25,0.85), 0px 0 0 rgba(203,255,0,0), 0px 0 0 rgba(95,209,223,0)";

export function AboutSection() {
  const { reducedMotion } = useSceneUI();
  const resumeHref = profile.resumeUrl?.trim();

  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const leftStatementRef = useRef<HTMLDivElement>(null);
  const rightStatementRef = useRef<HTMLDivElement>(null);
  const vortexLabelRef = useRef<HTMLDivElement>(null);

  const [isDesktop, setIsDesktop] = useState(false);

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
      return;
    }

    const sectionEl = sectionRef.current;
    const titleEl = titleRef.current;
    const leftEl = leftStatementRef.current;
    const rightEl = rightStatementRef.current;
    const vortexEl = vortexLabelRef.current;
    if (!sectionEl || !titleEl || !leftEl || !rightEl || !vortexEl) return;

    const ctx = gsap.context(() => {
      gsap.set(titleEl, { opacity: 0, y: 28, filter: "blur(8px)" });
      gsap.set(leftEl, {
        yPercent: -50,
        x: "3.2vw",
        y: "44vh",
        scaleY: 1.12,
        opacity: 0,
        filter: "blur(10px)",
        textShadow: SHADOW_EDGE,
      });
      gsap.set(rightEl, {
        yPercent: -50,
        x: "-3.2vw",
        y: "44vh",
        scaleY: 1.12,
        opacity: 0,
        filter: "blur(10px)",
        textShadow: SHADOW_EDGE,
      });
      gsap.set(vortexEl, { opacity: 0, y: 18, filter: "blur(6px)" });

      const proxy = { spin: 0, vortex: 0 };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          onUpdate: (self) => {
            sceneMotion.aboutProgress = self.progress;
          },
          onLeave: () => {
            sceneMotion.aboutProgress = 0;
            sceneMotion.aboutVortex = 0;
          },
          onLeaveBack: () => {
            sceneMotion.aboutProgress = 0;
            sceneMotion.aboutSpin = 0;
            sceneMotion.aboutVortex = 0;
          },
        },
      });

      // Beat 1 (0.00 -> 0.30): 3D H spins 360 deg & shrinks; title rises, then blurs out top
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
          filter: "blur(0px)",
          duration: 0.12,
          ease: "power3.out",
        },
        0.04
      );
      tl.to(
        titleEl,
        {
          opacity: 0,
          y: "-14vh",
          filter: "blur(10px)",
          duration: 0.1,
          ease: "power2.in",
        },
        0.2
      );

      // Beat 2 (0.18 -> 0.57): Left editorial statement hugs left contour of 3D H
      tl.to(
        leftEl,
        {
          x: "0vw",
          y: "4vh",
          scaleY: 1,
          opacity: 1,
          filter: "blur(0px)",
          textShadow: SHADOW_CRISP,
          duration: 0.15,
          ease: "power2.out",
        },
        0.18
      );
      tl.to(
        leftEl,
        {
          x: "0vw",
          y: "-4vh",
          duration: 0.1,
          ease: "none",
        },
        0.33
      );
      tl.to(
        leftEl,
        {
          x: "3.2vw",
          y: "-44vh",
          scaleY: 1.12,
          opacity: 0,
          filter: "blur(10px)",
          textShadow: SHADOW_EDGE,
          duration: 0.14,
          ease: "power2.in",
        },
        0.43
      );

      // Beat 3 (0.46 -> 0.82): Right editorial statement hugs right contour of 3D H
      tl.to(
        rightEl,
        {
          x: "0vw",
          y: "4vh",
          scaleY: 1,
          opacity: 1,
          filter: "blur(0px)",
          textShadow: SHADOW_CRISP,
          duration: 0.14,
          ease: "power2.out",
        },
        0.46
      );
      tl.to(
        rightEl,
        {
          x: "0vw",
          y: "-4vh",
          duration: 0.09,
          ease: "none",
        },
        0.6
      );
      tl.to(
        rightEl,
        {
          x: "-3.2vw",
          y: "-44vh",
          scaleY: 1.12,
          opacity: 0,
          filter: "blur(10px)",
          textShadow: SHADOW_EDGE,
          duration: 0.13,
          ease: "power2.in",
        },
        0.69
      );

      // Beat 4 (0.74 -> 1.00): 3D Tech Stack Vortex spirals around the 3D H
      tl.to(
        proxy,
        {
          vortex: 1,
          duration: 0.22,
          ease: "power2.out",
          onUpdate: () => {
            sceneMotion.aboutVortex = proxy.vortex;
          },
        },
        0.74
      );
      tl.to(
        vortexEl,
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.12,
          ease: "power2.out",
        },
        0.78
      );
      tl.to(
        proxy,
        {
          vortex: 0.95,
          duration: 0.04,
          onUpdate: () => {
            sceneMotion.aboutVortex = proxy.vortex;
          },
        },
        0.96
      );
    }, sectionEl);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      sceneMotion.aboutProgress = 0;
      sceneMotion.aboutSpin = 0;
      sceneMotion.aboutVortex = 0;
    };
  }, [enableChoreography]);

  const flatStack = profile.stack.flatMap((g) => g.items);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className={
        enableChoreography
          ? "relative min-h-[420vh] scroll-mt-24 bg-transparent"
          : "relative scroll-mt-24 border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/95 px-[clamp(1.25rem,3vw,2.75rem)] py-24"
      }
    >
      {enableChoreography ? (
        /* Desktop GSAP ScrollTrigger Sticky Stage around centered 3D H */
        <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-between overflow-hidden px-[clamp(1.25rem,3vw,2.75rem)] pt-16 pb-20">
          {/* Beat 1: Title above 3D H */}
          <div
            ref={titleRef}
            className="relative z-20 mx-auto max-w-3xl text-center will-change-[transform,opacity,filter]"
          >
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-[var(--accent-lime)]">
              /02 CAPABILITIES
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-none tracking-[-0.03em] uppercase text-[var(--text-primary)] [text-shadow:0_6px_28px_rgba(6,17,25,0.85)]"
            >
              What I Build
            </h2>
          </div>

          {/* Beat 2: Left editorial statement, right-aligned hugging left contour of 3D H */}
          <div
            ref={leftStatementRef}
            className="pointer-events-none absolute top-1/2 left-[clamp(1.5rem,3.5vw,3.5rem)] z-20 w-[min(35vw,34rem)] text-right will-change-[transform,opacity,filter]"
          >
            <p className="mb-3 font-mono text-xs tracking-[0.16em] uppercase text-[var(--accent-lime)]">
              01 / FRONTEND &amp; PRODUCT
            </p>
            <p className="font-sans text-[clamp(1.125rem,1.75vw,1.65rem)] font-semibold leading-[1.14] tracking-[-0.015em] uppercase text-[var(--text-primary)]">
              {STATEMENT_LEFT}
            </p>
          </div>

          {/* Beat 3: Right editorial statement, left-aligned hugging right contour of 3D H */}
          <div
            ref={rightStatementRef}
            className="pointer-events-none absolute top-1/2 right-[clamp(1.5rem,3.5vw,3.5rem)] z-20 w-[min(35vw,34rem)] text-left will-change-[transform,opacity,filter]"
          >
            <p className="mb-3 font-mono text-xs tracking-[0.16em] uppercase text-[var(--accent-lime)]">
              02 / END-TO-END SYSTEMS
            </p>
            <p className="font-sans text-[clamp(1.125rem,1.75vw,1.65rem)] font-semibold leading-[1.14] tracking-[-0.015em] uppercase text-[var(--text-primary)]">
              {STATEMENT_RIGHT}
            </p>
          </div>

          {/* Beat 4: Vortex HUD caption & optional config-gated Resume CTA */}
          <div
            ref={vortexLabelRef}
            className="relative z-20 flex flex-col items-center gap-4 text-center will-change-[transform,opacity,filter]"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-4 py-1.5 font-mono text-xs tracking-[0.14em] uppercase text-[var(--text-secondary)] backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)]"
              />
              <span>
                CORE STACK // {flatStack.length} TECHNOLOGIES IN ORBIT
              </span>
            </p>

            {resumeHref ? (
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-lime)] hover:text-[var(--accent-lime)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            ) : null}
          </div>
        </div>
      ) : (
        /* Mobile (< 1024px) & Reduced-Motion Editorial Fallback (no boxes) */
        <div className="mx-auto max-w-3xl space-y-12 overflow-x-clip">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.14em] uppercase text-[var(--accent-lime)]">
              /02 CAPABILITIES
            </p>
            <h2
              id="about-heading"
              className="font-display text-[clamp(2rem,6vw,3rem)] font-bold leading-[1.04] tracking-[-0.03em] uppercase text-[var(--text-primary)]"
            >
              What I Build
            </h2>
          </div>

          <div className="space-y-10">
            <div className="space-y-3">
              <p className="font-mono text-xs tracking-[0.14em] uppercase text-[var(--accent-lime)]">
                01 / FRONTEND &amp; PRODUCT
              </p>
              <p className="font-sans text-lg font-semibold leading-[1.18] tracking-[-0.015em] uppercase text-[var(--text-primary)] sm:text-xl">
                {STATEMENT_LEFT}
              </p>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs tracking-[0.14em] uppercase text-[var(--accent-lime)]">
                02 / END-TO-END SYSTEMS
              </p>
              <p className="font-sans text-lg font-semibold leading-[1.18] tracking-[-0.015em] uppercase text-[var(--text-primary)] sm:text-xl">
                {STATEMENT_RIGHT}
              </p>
            </div>
          </div>

          <div className="space-y-4 border-t border-[var(--border-subtle)] pt-8">
            <p className="font-mono text-xs tracking-[0.14em] uppercase text-[var(--text-secondary)]">
              Core Stack
            </p>
            <ul className="flex flex-wrap gap-2">
              {flatStack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          {resumeHref ? (
            <div>
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-lime)] hover:text-[var(--accent-lime)]"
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
