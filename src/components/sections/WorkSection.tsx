"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Box, List } from "lucide-react";
import { projects } from "@/data/projects";
import { setSceneUIState, type WorkViewMode } from "@/lib/sceneState";
import { ProceduralMockupCard } from "@/components/ui/ProceduralMockupCard";
import { useSceneUI } from "@/components/ui/useSceneUI";

const MOBILE_BREAKPOINT = 768;

export function WorkSection() {
  const { workViewMode, hoveredProjectIndex } = useSceneUI();
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Default mobile viewports to touch-friendly List view on initial mount.
  useEffect(() => {
    if (window.innerWidth < MOBILE_BREAKPOINT) {
      setSceneUIState({ workViewMode: "list" });
    }
  }, []);

  const activeIndex =
    hoveredProjectIndex !== null &&
    hoveredProjectIndex >= 0 &&
    hoveredProjectIndex < projects.length
      ? hoveredProjectIndex
      : selectedIndex;
  const activeProject = projects[activeIndex] ?? projects[0];

  function handleModeChange(mode: WorkViewMode) {
    setSceneUIState({ workViewMode: mode });
  }

  function handleProjectFocus(index: number) {
    setSelectedIndex(index);
    setSceneUIState({ hoveredProjectIndex: index });
  }

  function handleProjectBlur() {
    setSceneUIState({ hoveredProjectIndex: null });
  }

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className={[
        "relative border-t border-[var(--border-subtle)] px-[clamp(1.25rem,3vw,2.75rem)] py-24 sm:py-32",
        workViewMode === "3d"
          ? "pointer-events-none bg-transparent"
          : "z-10 bg-[var(--bg-base)]/85",
      ].join(" ")}
    >
      <div className="mx-auto max-w-7xl space-y-12">
        {/* Section header + 3D / List toggle */}
        <div className="pointer-events-auto relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              /03 SELECTED WORK
            </p>
            <h2
              id="work-heading"
              className="font-display text-[clamp(2rem,4.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)]"
            >
              Six shipped products
            </h2>
          </div>

          <div
            role="group"
            aria-label="Project view mode"
            className="inline-flex self-start rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-1 sm:self-auto"
          >
            <button
              type="button"
              onClick={() => handleModeChange("3d")}
              aria-pressed={workViewMode === "3d"}
              className={[
                "inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-mono text-xs tracking-[0.12em] uppercase transition-colors duration-200",
                workViewMode === "3d"
                  ? "bg-[var(--accent-lime)] font-medium text-[var(--accent-lime-text)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              ].join(" ")}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("list")}
              aria-pressed={workViewMode === "list"}
              className={[
                "inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-mono text-xs tracking-[0.12em] uppercase transition-colors duration-200",
                workViewMode === "list"
                  ? "bg-[var(--accent-lime)] font-medium text-[var(--accent-lime-text)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              ].join(" ")}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* 3D Stage View (desktop) */}
        {workViewMode === "3d" ? (
          <div className="space-y-6">
            {/* Interactive transparent stage viewport for WebGL 3D cards */}
            <div className="relative flex min-h-[54vh] flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-transparent p-5 sm:min-h-[62vh] sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)]"
                  />
                  3D STAGE // {activeProject.id} OF 0{projects.length}
                </span>
                <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
                  {activeProject.category} · {activeProject.year}
                </span>
              </div>

              {/* Active project focal summary bar */}
              <div className="pointer-events-auto relative z-10 mt-auto grid gap-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-5 backdrop-blur-md lg:grid-cols-12 lg:items-center">
                <div className="space-y-2 lg:col-span-5">
                  <p className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--accent-lime)]">
                    {activeProject.id} · {activeProject.role}
                  </p>
                  <h3 className="font-display text-[clamp(1.5rem,2.8vw,2.25rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)]">
                    {activeProject.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {activeProject.summary}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {activeProject.stack.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-void)]/50 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <ProceduralMockupCard project={activeProject} compact />
                </div>

                <div className="flex lg:col-span-3 lg:justify-end">
                  <Link
                    href={`/work/${activeProject.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent-lime)] px-5 font-mono text-xs font-medium tracking-[0.12em] uppercase text-[var(--accent-lime-text)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Accessible project quick-select bar */}
            <nav
              aria-label="Quick select project"
              className="pointer-events-auto relative z-10 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
            >
              {projects.map((project, index) => {
                const isSelected = activeIndex === index;
                return (
                  <Link
                    key={project.slug}
                    href={`/work/${project.slug}`}
                    onMouseEnter={() => handleProjectFocus(index)}
                    onFocus={() => handleProjectFocus(index)}
                    onMouseLeave={handleProjectBlur}
                    onBlur={handleProjectBlur}
                    className={[
                      "group flex min-h-11 flex-col justify-between rounded-lg border p-3 transition-colors duration-200",
                      isSelected
                        ? "border-[var(--border-accent)] bg-[var(--bg-surface-hover)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 hover:border-[var(--border-strong)]",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={[
                          "font-mono text-xs tracking-[0.12em]",
                          isSelected
                            ? "text-[var(--accent-lime)]"
                            : "text-[var(--text-secondary)]",
                        ].join(" ")}
                      >
                        {project.id}
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-lime)]"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="mt-2 truncate font-display text-sm font-bold text-[var(--text-primary)]">
                      {project.title}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ) : (
          /* List View (and default touch-friendly mobile view) */
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              {/* Desktop scannable table/rows */}
              <div className="hidden divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] md:block">
                {projects.map((project, index) => {
                  const isActive = activeIndex === index;
                  return (
                    <Link
                      key={project.slug}
                      href={`/work/${project.slug}`}
                      onMouseEnter={() => handleProjectFocus(index)}
                      onFocus={() => handleProjectFocus(index)}
                      onMouseLeave={handleProjectBlur}
                      onBlur={handleProjectBlur}
                      className="group grid grid-cols-12 items-center gap-4 py-5 transition-colors duration-200 hover:bg-[var(--bg-surface)]/45"
                    >
                      <span
                        className={[
                          "col-span-1 font-mono text-xs tracking-[0.12em] transition-colors",
                          isActive
                            ? "text-[var(--accent-lime)]"
                            : "text-[var(--text-secondary)] group-hover:text-[var(--accent-lime)]",
                        ].join(" ")}
                      >
                        {project.id}
                      </span>

                      <div className="col-span-4 space-y-0.5">
                        <span className="block font-display text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                          {project.title}
                        </span>
                        <span className="block font-mono text-xs text-[var(--text-secondary)]">
                          {project.role}
                        </span>
                      </div>

                      <span className="col-span-2 font-mono text-xs tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                        {project.category}
                      </span>

                      <span className="col-span-1 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                        {project.year}
                      </span>

                      <div className="col-span-3 flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <span className="col-span-1 flex justify-end">
                        <ArrowUpRight
                          className="h-4 w-4 text-[var(--text-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-lime)]"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Mobile touch-friendly cards */}
              <div className="grid gap-4 md:hidden">
                {projects.map((project) => (
                  <Link
                    key={project.slug}
                    href={`/work/${project.slug}`}
                    className="group block space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-4 transition-colors duration-200 hover:border-[var(--border-accent)]"
                  >
                    <ProceduralMockupCard project={project} compact />

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-[var(--accent-lime)]">
                          {project.id} · {project.category.toUpperCase()}
                        </span>
                        <span className="tabular-nums text-[var(--text-secondary)]">
                          {project.year}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                            {project.title}
                          </h3>
                          <p className="font-mono text-xs text-[var(--text-secondary)]">
                            {project.role}
                          </p>
                        </div>
                        <ArrowUpRight
                          className="mt-1 h-4 w-4 shrink-0 text-[var(--text-secondary)] group-hover:text-[var(--accent-lime)]"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-void)]/45 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Sticky desktop hover preview card */}
            <aside
              aria-label="Project preview"
              className="sticky top-28 hidden space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-5 lg:col-span-4 lg:block"
            >
              <ProceduralMockupCard project={activeProject} />
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-[var(--accent-lime)]">
                    {activeProject.id} · {activeProject.category.toUpperCase()}
                  </span>
                  <span className="tabular-nums text-[var(--text-secondary)]">
                    {activeProject.year}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                  {activeProject.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeProject.summary}
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
