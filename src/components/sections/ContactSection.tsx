"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check } from "lucide-react";
import { profile } from "@/data/profile";
import { useSceneUI } from "@/components/ui/useSceneUI";

const FOOTER_NAV = [
  { id: "hero", label: "Hero", href: "#hero" },
  { id: "about", label: "About", href: "#about" },
  { id: "work", label: "Work", href: "#work" },
] as const;

export function ContactSection() {
  const { reducedMotion } = useSceneUI();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      // Fallback for non-secure contexts where clipboard API is restricted.
      const input = document.createElement("input");
      input.value = profile.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 2200);
  }

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) {
    const target = document.getElementById(sectionId);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }

  function handleBackToTop() {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="pointer-events-auto relative z-10 overflow-hidden border-t border-white/12 bg-[#061119] pt-20 pb-4 sm:pt-28 sm:pb-6"
    >
      <h2 id="contact-heading" className="sr-only">
        Contact
      </h2>

      {/* Top 3-column editorial row */}
      <div className="mx-auto grid max-w-7xl gap-12 px-[clamp(1.25rem,3vw,2.75rem)] lg:grid-cols-12 lg:gap-8">
        {/* Col 1: Status + direct click-to-copy email */}
        <div className="flex flex-col items-start gap-5 lg:col-span-6">
          <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.14em] uppercase text-[#B8CCD9]">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!reducedMotion ? (
                <span className="absolute inset-0 animate-ping rounded-full bg-[#CBFF00] opacity-70" />
              ) : null}
              <span className="relative h-2 w-2 rounded-full bg-[#CBFF00]" />
            </span>
            <span>Available for work</span>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${profile.email}`}
            className="min-h-11 max-w-full break-all border-b border-white/25 pb-1 text-left font-display text-[clamp(1.35rem,2.6vw,2.25rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#F7FAFC] transition-colors duration-200 hover:border-[#CBFF00] hover:text-[#CBFF00]"
          >
            {profile.email}
          </button>

          <div className="flex min-h-11 items-center">
            {copied ? (
              <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] uppercase text-[#CBFF00]">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Copied to clipboard</span>
              </span>
            ) : (
              <a
                href={`mailto:${profile.email}`}
                className="group inline-flex min-h-11 items-center gap-1.5 font-mono text-xs tracking-[0.12em] uppercase text-[#B8CCD9] transition-colors duration-200 hover:text-[#CBFF00]"
              >
                <span>Open mail app</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
          </div>

          <span className="sr-only" role="status" aria-live="polite">
            {copied ? `${profile.email} copied to clipboard` : ""}
          </span>
        </div>

        {/* Col 2: Navigation */}
        <nav aria-label="Footer navigation" className="lg:col-span-3">
          <ul className="flex flex-col items-start gap-1">
            {FOOTER_NAV.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className="inline-flex min-h-11 items-center font-mono text-xs tracking-[0.14em] uppercase text-[#B8CCD9] transition-colors duration-200 hover:text-[#F7FAFC]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Col 3: Socials + Back to top */}
        <div className="flex flex-col items-start justify-between gap-6 lg:col-span-3">
          <ul className="flex flex-col items-start gap-1">
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-1.5 font-mono text-xs tracking-[0.14em] uppercase text-[#B8CCD9] transition-colors duration-200 hover:text-[#CBFF00]"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleBackToTop}
            className="group inline-flex min-h-11 items-center gap-1.5 font-mono text-xs tracking-[0.14em] uppercase text-[#B8CCD9] transition-colors duration-200 hover:text-[#F7FAFC]"
          >
            <span>Back to top</span>
            <ArrowUp
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Thin copyright bar */}
      <div className="mx-auto mt-16 max-w-7xl px-[clamp(1.25rem,3vw,2.75rem)]">
        <div className="border-t border-white/12 pt-6">
          <p className="font-mono text-xs tracking-[0.12em] uppercase text-[#B8CCD9]">
            © {new Date().getFullYear()} {profile.brandName.toUpperCase()}
          </p>
        </div>
      </div>

      {/* Monumental bookend wordmark */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden px-[clamp(0.5rem,1.5vw,1.5rem)] pt-5 pb-1 sm:pt-7 sm:pb-2"
      >
        <p className="w-full select-none whitespace-nowrap text-center font-display text-[clamp(2.75rem,13.5vw,15.5rem)] font-extrabold leading-[0.82] tracking-[-0.04em] uppercase text-[#F7FAFC]">
          {profile.brandName}
        </p>
      </div>
    </footer>
  );
}
