"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/data/profile";
import type { SectionId } from "@/lib/sceneState";
import { useSceneUI } from "./useSceneUI";

const NAV_ITEMS: { id: SectionId; label: string; href: string }[] = [
  { id: "about", label: "About", href: "/#about" },
  { id: "work", label: "Work", href: "/#work" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

function formatJakartaTime(): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

export function TopHud() {
  const pathname = usePathname();
  const { activeSection, activeRoute, reducedMotion } = useSceneUI();
  const [jakartaTime, setJakartaTime] = useState<string | null>(null);
  const isHome = pathname === "/";

  useEffect(() => {
    const update = () => setJakartaTime(formatJakartaTime());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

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
        <div className="pointer-events-auto flex items-center gap-5">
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
              <circle cx="9" cy="9" r="2.75" fill="var(--accent-lime)" />
            </svg>
            <span className="font-display text-sm font-bold tracking-[-0.03em] uppercase sm:text-base">
              {profile.brandName}
            </span>
          </Link>

          <span
            aria-label="Local time in Jakarta, Indonesia"
            className="hidden items-center font-mono text-xs tabular-nums tracking-[0.12em] uppercase text-[var(--text-muted)] sm:inline-flex"
          >
            {jakartaTime ? `JAKARTA (ID) ${jakartaTime}` : "JAKARTA (ID)"}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-4 sm:gap-7">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-4 sm:gap-6"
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
                        ? "border-b border-dotted border-[var(--accent-lime)]"
                        : "border-b border-transparent",
                    ].join(" ")}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/#contact"
            onClick={(e) => handleSectionClick(e, "contact")}
            className="hidden min-h-11 items-center font-mono text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent-lime)] transition-opacity duration-200 hover:opacity-80 md:inline-flex"
          >
            Let&apos;s Talk
          </Link>
        </div>
      </div>
    </header>
  );
}
