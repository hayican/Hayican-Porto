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
  const { activeSection, workViewMode, hoveredProjectIndex } = useSceneUI();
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

  if (workViewMode === "3d") {
    return (
      <section
        id="work"
        aria-labelledby="work-heading"
        className="pointer-events-none relative w-full min-h-[120svh] border-0 bg-transparent p-0"
      >
        <h2 id="work-heading" className="sr-only">
          Selected Work
        </h2>

        {activeSection === "work" ? (
          <div
            role="group"
            aria-label="Project view mode"
            className="pointer-events-auto fixed bottom-6 left-6 z-40 inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-1 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => handleModeChange("3d")}
              aria-pressed
              aria-label="3D view"
              title="3D view"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[var(--accent-lime)] text-[var(--accent-lime-text)] transition-colors duration-200"
            >
              <Box className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("list")}
              aria-pressed={false}
              aria-label="List view"
              title="List view"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--text-primary)]"
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="pointer-events-auto relative z-10 scroll-mt-24 overflow-x-clip border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/90 px-[clamp(1.25rem,3vw,2.75rem)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl space-y-12">
        {/* Section header + 3D / List toggle */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="work-heading"
            className="font-display text-[clamp(2rem,4.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)]"
          >
            Selected Work
          </h2>

          <div
            role="group"
            aria-label="Project view mode"
            className="inline-flex self-start rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-1 sm:self-auto"
          >
            <button
              type="button"
              onClick={() => handleModeChange("3d")}
              aria-pressed={false}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--text-primary)]"
            >
              <Box className="h-4 w-4" aria-hidden="true" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("list")}
              aria-pressed
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent-lime)] px-4 font-mono text-xs font-medium tracking-[0.12em] uppercase text-[var(--accent-lime-text)] transition-colors duration-200"
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* List View (and default touch-friendly mobile view) */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-8">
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
                        "col-span-1 font-mono text-xs tabular-nums tracking-[0.12em] transition-colors",
                        isActive
                          ? "text-[var(--accent-lime)]"
                          : "text-[var(--text-secondary)] group-hover:text-[var(--accent-lime)]",
                      ].join(" ")}
                    >
                      {project.id}
                    </span>

                    <div className="col-span-4 min-w-0 space-y-0.5">
                      <span className="block truncate font-display text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                        {project.title}
                      </span>
                      <span className="block truncate font-mono text-xs text-[var(--text-secondary)]">
                        {project.role}
                      </span>
                    </div>

                    <span className="col-span-2 font-mono text-xs tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                      {project.category}
                    </span>

                    <span className="col-span-1 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                      {project.year}
                    </span>

                    <span className="col-span-3 truncate font-mono text-xs text-[var(--text-secondary)]">
                      {project.stack.slice(0, 3).join(" / ")}
                    </span>

                    <span className="col-span-1 flex justify-end">
                      <ArrowUpRight
                        className="h-4 w-4 text-[var(--text-secondary)] transition-colors duration-200 group-hover:text-[var(--accent-lime)]"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Mobile touch-friendly 1:1 square cards */}
            <div className="grid gap-4 md:hidden">
              {projects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  className="group block min-w-0 space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-4 transition-colors duration-200 hover:border-[var(--border-strong)]"
                >
                  <ProceduralMockupCard
                    project={project}
                    aspect="square"
                    compact
                  />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--text-secondary)]">
                      <span className="tabular-nums">
                        {project.id} · {project.category.toUpperCase()}
                      </span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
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

                    <p className="pt-1 font-mono text-xs text-[var(--text-secondary)]">
                      {project.stack.slice(0, 3).join(" / ")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Sticky desktop 1:1 square hover preview card */}
          <aside
            aria-label="Project preview"
            className="sticky top-28 hidden space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-4 lg:col-span-4 lg:block"
          >
            <ProceduralMockupCard project={activeProject} aspect="square" />
            <div className="space-y-2 px-1">
              <div className="flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
                <span className="tabular-nums">
                  {activeProject.id} · {activeProject.category.toUpperCase()}
                </span>
                <span className="tabular-nums">{activeProject.year}</span>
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
      </div>
    </section>
  );
}
