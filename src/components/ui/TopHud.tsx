"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { profile } from "@/data/profile";
import {
  setSceneUIState,
  type SectionId,
  type ThemeMode,
} from "@/lib/sceneState";
import { useSceneUI } from "./useSceneUI";

const THEME_STORAGE_KEY = "hayican-theme";

const NAV_ITEMS: { id: SectionId; label: string; href: string }[] = [
  { id: "about", label: "About", href: "/#about" },
  { id: "work", label: "Work", href: "/#work" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function TopHud() {
  const pathname = usePathname();
  const { activeSection, activeRoute, reducedMotion, theme } = useSceneUI();
  const isHome = pathname === "/";
  const isLight = theme === "light";

  useEffect(() => {
    let mode: ThemeMode = "dark";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") mode = saved;
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
    document.documentElement.dataset.theme = mode;
    setSceneUIState({ theme: mode });
  }, []);

  function handleToggleTheme() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
    document.documentElement.dataset.theme = next;
    setSceneUIState({ theme: next });
  }

  function handleSectionClick(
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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-[clamp(1.25rem,3vw,2.75rem)] py-[clamp(0.875rem,2vw,1.5rem)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="pointer-events-auto flex items-center">
          <Link
            href="/"
            aria-label={`${profile.brandName} home`}
            className="inline-flex min-h-11 items-center gap-2.5 text-[var(--text-primary)] transition-opacity duration-200 hover:opacity-80"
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
              <circle
                cx="9"
                cy="9"
                r="2.75"
                fill="var(--accent-lime)"
                stroke={isLight ? "var(--text-primary)" : "none"}
                strokeWidth="0.75"
              />
            </svg>
            <span className="font-display text-sm font-bold tracking-[-0.03em] uppercase sm:text-base">
              {profile.brandName}
            </span>
          </Link>
        </div>

        <div className="pointer-events-auto flex items-center gap-3 sm:gap-6">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-3.5 sm:gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeRoute === "home" && activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleSectionClick(e, item.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={[
                    "inline-flex min-h-11 items-center font-mono text-xs tracking-[0.14em] uppercase transition-colors duration-200",
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "pb-0.5 transition-colors duration-200",
                      isActive
                        ? isLight
                          ? "border-b border-dotted border-[var(--text-primary)]"
                          : "border-b border-dotted border-[var(--accent-lime)]"
                        : "border-b border-transparent",
                    ].join(" ")}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
            aria-pressed={isLight}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 font-mono text-xs tracking-[0.14em] uppercase text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--text-primary)] sm:min-w-0"
          >
            {isLight ? (
              <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isLight ? "Light" : "Dark"}</span>
          </button>

          <Link
            href="/#contact"
            onClick={(e) => handleSectionClick(e, "contact")}
            className="hidden min-h-11 items-center font-mono text-xs font-medium tracking-[0.14em] uppercase transition-opacity duration-200 hover:opacity-85 md:inline-flex"
          >
            <span
              className={
                isLight
                  ? "rounded-full border border-[var(--border-subtle)] bg-[var(--accent-lime)] px-3.5 py-1.5 text-[var(--accent-lime-text)]"
                  : "text-[var(--accent-lime)]"
              }
            >
              Let&apos;s Talk
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
