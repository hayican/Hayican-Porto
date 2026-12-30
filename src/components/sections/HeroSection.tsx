import { profile } from "@/data/profile";

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col items-center justify-end bg-transparent px-[clamp(1.25rem,3vw,2.75rem)] pt-24 pb-24"
    >
      {/* Visible on mobile; sr-only on desktop where HeroWordmark3D renders HAYICAN */}
      <h1
        id="hero-heading"
        className="font-display text-center text-[clamp(2.75rem,13vw,4.75rem)] font-extrabold leading-[0.9] tracking-[-0.04em] uppercase text-[var(--text-primary)] md:sr-only"
      >
        {profile.brandName}
      </h1>
    </section>
  );
}
