"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { setSceneUIState, type SectionId } from "@/lib/sceneState";
import { useSceneUI } from "./useSceneUI";

const NAV_ITEMS: { id: SectionId; label: string; href: string }[] = [
  { id: "work", label: "Work", href: "/#work" },
  { id: "about", label: "About", href: "/#about" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { activeSection, activeRoute, reducedMotion } = useSceneUI();
  const isHome = pathname === "/";

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: SectionId,
  ) {
    if (!isHome) return;
    const target = document.getElementById(sectionId);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-[clamp(1.25rem,3vw,2.75rem)] pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-1.5 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-2">
        <div className="hidden sm:block" aria-hidden="true" />

        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-1 backdrop-blur-md sm:gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeRoute === "home" && activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={[
                  "inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-200 sm:gap-2 sm:px-4 sm:text-xs sm:tracking-[0.1em]",
                  isActive
                    ? "bg-[var(--bg-surface-hover)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                ].join(" ")}
              >
                <span
                  aria-hidden="true"
                  className={[
                    "h-1.5 w-1.5 rounded-full transition-colors duration-200",
                    isActive
                      ? "bg-[var(--accent-lime)]"
                      : "bg-transparent",
                  ].join(" ")}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="pointer-events-auto flex justify-end">
          <button
            type="button"
            onClick={() => setSceneUIState({ reducedMotion: !reducedMotion })}
            aria-pressed={reducedMotion}
            aria-label={
              reducedMotion
                ? "Motion reduced. Switch to full motion"
                : "Full motion enabled. Switch to reduced motion"
            }
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--text-secondary)] backdrop-blur-md transition-colors duration-200 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:gap-2 sm:px-3.5 sm:text-xs sm:tracking-[0.1em]"
          >
            <span
              aria-hidden="true"
              className={[
                "h-1.5 w-1.5 rounded-full",
                reducedMotion
                  ? "bg-[var(--text-muted)]"
                  : "bg-[var(--accent-lime)]",
              ].join(" ")}
            />
            <span className="hidden md:inline">Motion:</span>
            <span>{reducedMotion ? "Reduced" : "Full"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
