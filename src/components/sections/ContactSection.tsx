"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { profile } from "@/data/profile";

export function ContactSection() {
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

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-base)] px-[clamp(1.25rem,3vw,2.75rem)] pt-24 pb-28 sm:pt-32 sm:pb-32"
    >
      <div className="mx-auto max-w-7xl space-y-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              /04 CONTACT
            </p>
            <h2
              id="contact-heading"
              className="font-display text-[clamp(2rem,4.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)]"
            >
              Have a product to build or a frontend team to join?
            </h2>
            <p className="max-w-[54ch] text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Send a short note with scope, timeline, or role details. Direct
              email is the fastest way to reach me.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy email address ${profile.email}`}
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[var(--accent-lime)] px-6 font-mono text-xs font-medium tracking-[0.12em] uppercase text-[var(--accent-lime-text)] transition-transform duration-200 ease-[var(--ease-architectural)] hover:scale-[1.02] active:scale-[0.98]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs tracking-[0.06em] text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-lime)] hover:text-[var(--accent-lime)]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{profile.email}</span>
            </a>

            <span className="sr-only" role="status" aria-live="polite">
              {copied ? `${profile.email} copied to clipboard` : ""}
            </span>
          </div>
        </div>

        {/* Social links + clean footer */}
        <footer className="flex flex-col gap-6 border-t border-[var(--border-subtle)] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {profile.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 items-center gap-1.5 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--accent-lime)]"
              >
                <span>{social.label}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>

          <p className="font-mono text-xs tracking-[0.08em] text-[var(--text-secondary)]">
            © {new Date().getFullYear()} {profile.brandName}. Built with Next.js
            &amp; Three.js.
          </p>
        </footer>
      </div>
    </section>
  );
}
