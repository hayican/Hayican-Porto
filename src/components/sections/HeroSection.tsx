import { ArrowDown } from "lucide-react";
import { profile } from "@/data/profile";

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-end bg-transparent px-[clamp(1.25rem,3vw,2.75rem)] pt-24 pb-24"
    >
      {/* Subtle bottom scrim keeps the scroll cue crisp over bright 3D speculars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-[var(--bg-base)]/75 via-[var(--bg-base)]/20 to-transparent"
      />

      {/* Visible on mobile; sr-only on desktop where HeroWordmark3D renders HAYICAN */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center gap-6 text-center">
        <h1
          id="hero-heading"
          className="font-display text-[clamp(2.75rem,13vw,4.75rem)] font-extrabold leading-[0.9] tracking-[-0.04em] uppercase text-[var(--text-primary)] md:sr-only"
        >
          {profile.brandName}
        </h1>

        <a
          href="#about"
          className="pointer-events-auto inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-primary)] transition-colors duration-200 hover:text-[var(--accent-lime)]"
        >
          <span>(SCROLL)</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
