import { ArrowDown } from "lucide-react";
import { profile } from "@/data/profile";

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] flex-col justify-between bg-transparent px-[clamp(1.25rem,3vw,2.75rem)] pt-24 pb-24 sm:pt-28 sm:pb-28"
    >
      {/* Subtle bottom scrim keeps hero typography above 4.5:1 over bright 3D speculars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[var(--bg-base)]/85 via-[var(--bg-base)]/30 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
        <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
          /01 {profile.brandName}
        </span>
        <span className="hidden font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)] sm:inline">
          WEB · MOBILE · 3D
        </span>
      </div>

      {/* Central viewport stays open for the 3D Refractive Liquid-Glass Sculpture */}
      <div className="relative z-10 mx-auto mt-auto w-full max-w-7xl pt-[28vh] sm:pt-[34vh]">
        <h1
          id="hero-heading"
          className="font-display text-[clamp(2.5rem,11.2vw,10.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] uppercase text-[var(--text-primary)] drop-shadow-[0_6px_28px_rgba(6,17,25,0.75)]"
        >
          {profile.brandName}
        </h1>

        <div className="mt-6 flex flex-col gap-6 border-t border-[var(--border-subtle)] pt-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[54ch] space-y-2">
            <p className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--accent-lime)] sm:text-sm">
              {profile.headline}
            </p>
            <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {profile.subheadline}
            </p>
          </div>

          <a
            href="#about"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-primary)] transition-colors duration-200 hover:text-[var(--accent-lime)] sm:self-end"
          >
            <span>(SCROLL)</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
