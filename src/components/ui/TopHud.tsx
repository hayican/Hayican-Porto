"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/data/profile";
import { useSceneUI } from "./useSceneUI";

export function TopHud() {
  const pathname = usePathname();
  const { reducedMotion } = useSceneUI();
  const isHome = pathname === "/";

  function handleContactClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!isHome) return;
    const target = document.getElementById("contact");
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-[clamp(1.25rem,3vw,2.75rem)] py-[clamp(1rem,2.4vw,1.75rem)]">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={`${profile.brandName} home`}
          className="pointer-events-auto inline-flex min-h-11 items-center gap-2.5 rounded-full pr-3 text-[var(--text-primary)] transition-opacity duration-200 hover:opacity-80"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1.25"
              y="1.25"
              width="15.5"
              height="15.5"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeOpacity="0.6"
            />
            <circle cx="9" cy="9" r="2.75" fill="var(--accent-lime)" />
          </svg>
          <span className="font-display text-sm font-bold tracking-[-0.03em] uppercase sm:text-base">
            {profile.brandName}
          </span>
        </Link>

        <Link
          href="/#contact"
          onClick={handleContactClick}
          className="pointer-events-auto inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--accent-lime)] px-5 font-mono text-xs font-medium tracking-[0.12em] uppercase text-[var(--accent-lime-text)] transition-transform duration-200 ease-[var(--ease-architectural)] hover:scale-[1.02] active:scale-[0.98]"
        >
          Let&apos;s Talk
        </Link>
      </div>
    </header>
  );
}
