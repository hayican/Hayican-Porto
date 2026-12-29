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

const LEFT_WORDS = STATEMENT_LEFT.split(" ");
const RIGHT_WORDS = STATEMENT_RIGHT.split(" ");
const DESKTOP_BREAKPOINT = 1024;

export function AboutSection() {
  const { reducedMotion } = useSceneUI();
  const resumeHref = profile.resumeUrl?.trim();

  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const leftStatementRef = useRef<HTMLDivElement>(null);
  const rightStatementRef = useRef<HTMLDivElement>(null);
  const resumeCtaRef = useRef<HTMLDivElement>(null);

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
    if (!sectionEl || !titleEl || !leftEl || !rightEl) return;

    const ctx = gsap.context(() => {
      const leftWords = leftEl.querySelectorAll(".about-word-left");
      const rightWords = rightEl.querySelectorAll(".about-word-right");

      gsap.set(titleEl, { opacity: 0, y: 28 });
      gsap.set(leftWords, {
        x: "3vw",
        y: "46vh",
        opacity: 0,
      });
      gsap.set(rightWords, {
        x: "-3vw",
        y: "46vh",
        opacity: 0,
      });
      if (resumeCtaRef.current) {
        gsap.set(resumeCtaRef.current, { opacity: 0, y: 18 });
      }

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

      // Beat 2 (0.18 -> 0.56): Left statement word-by-word staggered rise -> contour hold -> top sweep
      tl.to(
        leftWords,
        {
          x: "0vw",
          y: "2vh",
          opacity: 1,
          duration: 0.08,
          stagger: { amount: 0.1, from: "start" },
          ease: "power2.out",
        },
        0.18
      );
      tl.to(
        leftWords,
        {
          y: "-2vh",
          duration: 0.08,
          ease: "none",
        },
        0.36
      );
      tl.to(
        leftWords,
        {
          x: "3vw",
          y: "-48vh",
          opacity: 0,
          duration: 0.07,
          stagger: { amount: 0.08, from: "start" },
          ease: "power2.in",
        },
        0.44
      );

      // Beat 3 (0.46 -> 0.82): Right statement word-by-word staggered rise -> contour hold -> top sweep
      tl.to(
        rightWords,
        {
          x: "0vw",
          y: "2vh",
          opacity: 1,
          duration: 0.08,
          stagger: { amount: 0.1, from: "start" },
          ease: "power2.out",
        },
        0.46
      );
      tl.to(
        rightWords,
        {
          y: "-2vh",
          duration: 0.07,
          ease: "none",
        },
        0.64
      );
      tl.to(
        rightWords,
        {
          x: "-3vw",
          y: "-48vh",
          opacity: 0,
          duration: 0.07,
          stagger: { amount: 0.08, from: "start" },
          ease: "power2.in",
        },
        0.71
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
      if (resumeCtaRef.current) {
        tl.to(
          resumeCtaRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.12,
            ease: "power2.out",
          },
          0.78
        );
      }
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
            className="relative z-20 mx-auto max-w-3xl text-center will-change-transform"
          >
            <h2
              id="about-heading"
              className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-none tracking-[-0.03em] uppercase text-[var(--text-primary)] [text-shadow:0_6px_28px_rgba(6,17,25,0.85)]"
            >
              What I Build
            </h2>
          </div>

          {/* Beat 2: Left editorial statement, word-by-word hugging left contour of 3D H */}
          <div
            ref={leftStatementRef}
            className="pointer-events-none absolute top-1/2 left-[clamp(1.5rem,3.5vw,3.5rem)] z-20 w-[min(35vw,34rem)] -translate-y-1/2 text-right"
          >
            <p className="font-sans text-[clamp(1.125rem,1.75vw,1.65rem)] font-semibold leading-[1.14] tracking-[-0.015em] uppercase text-[var(--text-primary)] [text-shadow:0_6px_28px_rgba(6,17,25,0.85)]">
              {LEFT_WORDS.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="about-word-left mr-[0.28em] inline-block will-change-transform last:mr-0"
                >
                  {word}
                </span>
              ))}
            </p>
          </div>

          {/* Beat 3: Right editorial statement, word-by-word hugging right contour of 3D H */}
          <div
            ref={rightStatementRef}
            className="pointer-events-none absolute top-1/2 right-[clamp(1.5rem,3.5vw,3.5rem)] z-20 w-[min(35vw,34rem)] -translate-y-1/2 text-left"
          >
            <p className="font-sans text-[clamp(1.125rem,1.75vw,1.65rem)] font-semibold leading-[1.14] tracking-[-0.015em] uppercase text-[var(--text-primary)] [text-shadow:0_6px_28px_rgba(6,17,25,0.85)]">
              {RIGHT_WORDS.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="about-word-right mr-[0.28em] inline-block will-change-transform last:mr-0"
                >
                  {word}
                </span>
              ))}
            </p>
          </div>

          {/* Beat 4: Config-gated Resume CTA at bottom when resumeUrl is set */}
          {resumeHref ? (
            <div
              ref={resumeCtaRef}
              className="relative z-20 flex justify-center will-change-transform"
            >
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
          ) : (
            <div aria-hidden="true" />
          )}
        </div>
      ) : (
        /* Mobile (< 1024px) & Reduced-Motion Editorial Fallback (no boxes) */
        <div className="mx-auto max-w-3xl space-y-12 overflow-x-clip">
          <h2
            id="about-heading"
            className="font-display text-[clamp(2rem,6vw,3rem)] font-bold leading-[1.04] tracking-[-0.03em] uppercase text-[var(--text-primary)]"
          >
            What I Build
          </h2>

          <div className="space-y-8">
            <p className="font-sans text-lg font-semibold leading-[1.18] tracking-[-0.015em] uppercase text-[var(--text-primary)] sm:text-xl">
              {STATEMENT_LEFT}
            </p>
            <p className="font-sans text-lg font-semibold leading-[1.18] tracking-[-0.015em] uppercase text-[var(--text-primary)] sm:text-xl">
              {STATEMENT_RIGHT}
            </p>
          </div>

          <ul className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-8">
            {flatStack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
              >
                {tech}
              </li>
            ))}
          </ul>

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
