import { Download } from "lucide-react";
import { profile } from "@/data/profile";

export function AboutSection() {
  const resumeHref = profile.resumeUrl?.trim();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/90 px-[clamp(1.25rem,3vw,2.75rem)] py-24 backdrop-blur-[2px] sm:py-32"
    >
      <div className="mx-auto max-w-7xl space-y-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              /02 CAPABILITIES
            </p>
            <h2
              id="about-heading"
              className="font-display text-[clamp(2rem,4.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)]"
            >
              Engineering across the stack, sharpest at the interface.
            </h2>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <p className="max-w-[62ch] text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {profile.about}
            </p>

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
        </div>

        {/* Two capability pillars */}
        <div className="grid gap-6 md:grid-cols-2">
          {profile.capabilities.map((capability, index) => (
            <article
              key={capability.title}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-6 sm:p-8"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--accent-lime)]">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                  {capability.title}
                </h3>
                <p className="max-w-[54ch] text-base leading-relaxed text-[var(--text-secondary)]">
                  {capability.description}
                </p>
              </div>

              <ul className="mt-6 space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
                {capability.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-primary)]/90 sm:text-base"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-lime)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Four stack groups */}
        <div className="space-y-6 border-t border-[var(--border-subtle)] pt-12">
          <h3 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
            Core Stack
          </h3>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {profile.stack.map((group) => (
              <div key={group.category} className="space-y-3">
                <h4 className="font-mono text-xs font-medium tracking-[0.12em] uppercase text-[var(--text-primary)]">
                  {group.category}
                </h4>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
