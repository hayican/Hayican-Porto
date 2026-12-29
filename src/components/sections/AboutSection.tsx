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
  "I'm a software developer working across fullstack web and mobile delivery. In a team I focus on frontend architecture — design systems, complex interaction, accessibility, and performance.";

const STATEMENT_RIGHT =
  "I can own the backend, data model, and release pipeline when a project needs end-to-end execution. I care about clear code boundaries and software that holds up under real usage.";

const DESKTOP_BREAKPOINT = 1024;

export function AboutSection() {
  const { reducedMotion } = useSceneUI();
  const resumeHref = profile.resumeUrl?.trim();

  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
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
    const leftEl = leftCardRef.current;
    const rightEl = rightCardRef.current;
    const vortexEl = vortexLabelRef.current;
    if (!sectionEl || !titleEl || !leftEl || !rightEl || !vortexEl) return;

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set(titleEl, { opacity: 0, y: 24 });
      gsap.set(leftEl, {
        xPercent: -50,
        yPercent: -50,
        x: "0vw",
        y: "34vh",
        scale: 0.84,
        rotateY: 0,
        rotateZ: 0,
        opacity: 0,
      });
      gsap.set(rightEl, {
        xPercent: -50,
        yPercent: -50,
        x: "0vw",
        y: "34vh",
        scale: 0.84,
        rotateY: 0,
        rotateZ: 0,
        opacity: 0,
      });
      gsap.set(vortexEl, { opacity: 0, y: 18 });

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

      // Beat 1 (0.00 -> 0.22): 3D model spins once (360 deg) & shrinks slightly; title rises above it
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
          duration: 0.16,
          ease: "power3.out",
        },
        0.06
      );

      // Beat 2 (0.18 -> 0.56): Statement 1 arcs bottom-center -> left around 3D model -> top-center
      tl.to(
        leftEl,
        {
          x: "-28vw",
          y: "0vh",
          scale: 1,
          rotateY: 14,
          rotateZ: -1.5,
          opacity: 1,
          duration: 0.19,
          ease: "power2.out",
        },
        0.18
      );
      tl.to(
        leftEl,
        {
          x: "0vw",
          y: "-32vh",
          scale: 0.82,
          rotateY: 0,
          rotateZ: 0,
          opacity: 0,
          duration: 0.19,
          ease: "power2.in",
        },
        0.37
      );

      // Beat 3 (0.46 -> 0.82): Statement 2 arcs bottom-center -> right around 3D model -> top-center
      tl.to(
        rightEl,
        {
          x: "28vw",
          y: "0vh",
          scale: 1,
          rotateY: -14,
          rotateZ: 1.5,
          opacity: 1,
          duration: 0.18,
          ease: "power2.out",
        },
        0.46
      );
      tl.to(
        rightEl,
        {
          x: "0vw",
          y: "-32vh",
          scale: 0.82,
          rotateY: 0,
          rotateZ: 0,
          opacity: 0,
          duration: 0.18,
          ease: "power2.in",
        },
        0.64
      );

      // Beat 4 (0.72 -> 1.00): 6G-style Tech Stack Vortex spirals around the 3D model
      tl.to(
        proxy,
        {
          vortex: 1,
          duration: 0.24,
          ease: "power2.out",
          onUpdate: () => {
            sceneMotion.aboutVortex = proxy.vortex;
          },
        },
        0.72
      );
      tl.to(
        vortexEl,
        {
          opacity: 1,
          y: 0,
          duration: 0.14,
          ease: "power2.out",
        },
        0.78
      );
      // Gentle hold before transitioning out to /03 Work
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
          ? "relative min-h-[420vh] bg-transparent"
          : "relative border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/90 px-[clamp(1.25rem,3vw,2.75rem)] py-24 backdrop-blur-[2px]"
      }
    >
      {enableChoreography ? (
        /* Desktop GSAP ScrollTrigger Sticky Stage around centered 3D LiquidSculpture */
        <div
          className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-between overflow-hidden px-[clamp(1.25rem,3vw,2.75rem)] pt-16 pb-20"
          style={{ perspective: "1200px" }}
        >
          {/* Title above 3D model */}
          <div
            ref={titleRef}
            className="relative z-20 mx-auto max-w-3xl text-center"
          >
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-[var(--accent-lime)]">
              /02 CAPABILITIES
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-none tracking-[-0.03em] uppercase text-[var(--text-primary)] drop-shadow-[0_4px_24px_rgba(6,17,25,0.85)]"
            >
              What I Build
            </h2>
          </div>

          {/* Left orbital statement card */}
          <div
            ref={leftCardRef}
            className="pointer-events-none absolute top-1/2 left-1/2 z-20 w-[min(24rem,31vw)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 shadow-[0_24px_64px_rgba(6,17,25,0.65)] backdrop-blur-md"
          >
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--accent-lime)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)]"
              />
              <span>01 // FRONTEND &amp; PRODUCT</span>
            </div>
            <p className="text-base leading-relaxed text-[var(--text-primary)]">
              {STATEMENT_LEFT}
            </p>
          </div>

          {/* Right orbital statement card */}
          <div
            ref={rightCardRef}
            className="pointer-events-none absolute top-1/2 left-1/2 z-20 w-[min(24rem,31vw)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 shadow-[0_24px_64px_rgba(6,17,25,0.65)] backdrop-blur-md"
          >
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--accent-lime)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)]"
              />
              <span>02 // END-TO-END SYSTEMS</span>
            </div>
            <p className="text-base leading-relaxed text-[var(--text-primary)]">
              {STATEMENT_RIGHT}
            </p>
          </div>

          {/* Vortex caption & optional Resume CTA at bottom */}
          <div
            ref={vortexLabelRef}
            className="relative z-20 flex flex-col items-center gap-4 text-center"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--text-secondary)] backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)]"
              />
              <span>CORE STACK // {flatStack.length} TECHNOLOGIES IN ORBIT</span>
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
        /* Mobile & Reduced-Motion Clean Fallback */
        <div className="mx-auto max-w-3xl space-y-10">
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

          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-6">
              <p className="mb-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--accent-lime)]">
                01 // FRONTEND &amp; PRODUCT
              </p>
              <p className="text-base leading-relaxed text-[var(--text-primary)]">
                {STATEMENT_LEFT}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-6">
              <p className="mb-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--accent-lime)]">
                02 // END-TO-END SYSTEMS
              </p>
              <p className="text-base leading-relaxed text-[var(--text-primary)]">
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
