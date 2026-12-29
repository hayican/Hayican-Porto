import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  getAdjacentProjects,
  getProjectBySlug,
  projects,
} from "@/data/projects";
import { ProceduralMockupCard } from "@/components/ui/ProceduralMockupCard";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} · Hayican`,
      description: project.summary,
      type: "article",
      ...(project.mockup.cover
        ? { images: [{ url: project.mockup.cover, alt: project.title }] }
        : {}),
    },
  };
}

export default async function ProjectCaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { next } = getAdjacentProjects(project.slug);
  const liveHref = project.links.live?.trim();
  const repoHref = project.links.repo?.trim();
  const gallery = project.mockup.gallery ?? [];

  return (
    <SmoothScrollProvider route="project">
      <main className="relative z-10 min-h-screen bg-[var(--bg-base)] px-[clamp(1.25rem,3vw,2.75rem)] pt-28 pb-32">
        <article className="mx-auto max-w-5xl space-y-16">
          {/* Top back link */}
          <div>
            <Link
              href="/#work"
              className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--accent-lime)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Work</span>
            </Link>
          </div>

          {/* Case study header */}
          <header className="space-y-6">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.12em] uppercase">
              <span className="text-[var(--accent-lime)]">{project.id}</span>
              <span className="text-[var(--text-secondary)]">/</span>
              <span className="text-[var(--text-secondary)]">
                {project.category}
              </span>
              <span className="text-[var(--text-secondary)]">/</span>
              <span className="tabular-nums text-[var(--text-secondary)]">
                {project.year}
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.25rem,6vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[var(--text-primary)]">
              {project.title}
            </h1>

            <p className="max-w-[62ch] text-lg leading-relaxed text-[var(--text-secondary)] sm:text-xl">
              {project.summary}
            </p>

            {/* Metadata + optional live/repo links */}
            <div className="flex flex-wrap items-center justify-between gap-6 border-y border-[var(--border-subtle)] py-5">
              <div className="flex flex-wrap gap-x-10 gap-y-4">
                <div>
                  <span className="block font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--text-secondary)]">
                    Role
                  </span>
                  <span className="mt-1 block text-sm font-medium text-[var(--text-primary)]">
                    {project.role}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--text-secondary)]">
                    Category
                  </span>
                  <span className="mt-1 block text-sm font-medium text-[var(--text-primary)]">
                    {project.category}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--text-secondary)]">
                    Year
                  </span>
                  <span className="mt-1 block font-mono text-sm tabular-nums text-[var(--text-primary)]">
                    {project.year}
                  </span>
                </div>
              </div>

              {liveHref || repoHref ? (
                <div className="flex flex-wrap gap-3">
                  {liveHref ? (
                    <a
                      href={liveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent-lime)] px-5 font-mono text-xs font-medium tracking-[0.12em] uppercase text-[var(--accent-lime-text)] transition-transform duration-200 hover:scale-[1.02]"
                    >
                      <span>Live Site</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                  {repoHref ? (
                    <a
                      href={repoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-lime)] hover:text-[var(--accent-lime)]"
                    >
                      <span>Source Repo</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </header>

          {/* Hero visual */}
          <ProceduralMockupCard
            project={project}
            aspect="wide"
            label={`${project.category} · Overview`}
          />

          {/* Engineering breakdown */}
          <section
            aria-label="Engineering breakdown"
            className="grid gap-12 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-5">
              <h2 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--accent-lime)]">
                Challenge
              </h2>
              <p className="max-w-[62ch] text-base leading-relaxed text-[var(--text-secondary)]">
                {project.challenge}
              </p>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <h2 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--accent-lime)]">
                Solution
              </h2>
              <ol className="space-y-4">
                {project.solution.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/65 p-4"
                  >
                    <span className="font-mono text-xs text-[var(--accent-lime)]">
                      0{index + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-[var(--text-primary)]/95 sm:text-base">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Stack */}
          <section
            aria-label="Technology stack"
            className="space-y-4 border-t border-[var(--border-subtle)] pt-10"
          >
            <h2 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              Tech Stack
            </h2>
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </section>

          {/* Mockup gallery */}
          <section
            aria-label="Mockup gallery"
            className="space-y-5 border-t border-[var(--border-subtle)] pt-10"
          >
            <h2 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              Screens &amp; Blueprints
            </h2>
            {gallery.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {gallery.map((src, idx) => (
                  <ProceduralMockupCard
                    key={`${src}-${idx}`}
                    project={project}
                    imageSrc={src}
                  />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                <ProceduralMockupCard
                  project={project}
                  label="Architecture View"
                />
                <ProceduralMockupCard
                  project={project}
                  label="Interface Detail"
                />
              </div>
            )}
          </section>

          {/* Bottom navigation */}
          <nav
            aria-label="Project navigation"
            className="flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-10 sm:flex-row sm:items-center sm:justify-between"
          >
            <Link
              href="/#work"
              className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--accent-lime)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Work</span>
            </Link>

            {next ? (
              <Link
                href={`/work/${next.slug}`}
                className="group inline-flex min-h-11 items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 transition-colors duration-200 hover:border-[var(--accent-lime)]"
              >
                <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
                  Next:
                </span>
                <span className="font-display text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-lime)]">
                  {next.id} {next.title}
                </span>
                <ArrowRight
                  className="h-4 w-4 text-[var(--text-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--accent-lime)]"
                  aria-hidden="true"
                />
              </Link>
            ) : null}
          </nav>
        </article>
      </main>
    </SmoothScrollProvider>
  );
}
