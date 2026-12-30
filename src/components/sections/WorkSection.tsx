import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { ProceduralMockupCard } from "@/components/ui/ProceduralMockupCard";

export function WorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="pointer-events-none relative w-full border-0 bg-transparent p-0 md:min-h-[115svh]"
    >
      <h2 id="work-heading" className="sr-only">
        Selected Work
      </h2>

      {/* Mobile touch-friendly 1:1 square cards */}
      <div className="pointer-events-auto relative z-10 overflow-x-clip border-t border-white/12 bg-[#061119]/95 px-[clamp(1.25rem,3vw,2.75rem)] py-24 md:hidden">
        <p
          aria-hidden="true"
          className="mb-8 font-display text-[clamp(2rem,8vw,3rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#F7FAFC]"
        >
          Selected Work
        </p>

        <div className="grid gap-4">
          {projects.map((project) => (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className="group block min-w-0 space-y-4 rounded-xl border border-white/12 bg-[#102C40]/70 p-4 transition-colors duration-200 hover:border-white/25"
            >
              <ProceduralMockupCard project={project} aspect="square" compact />

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#B8CCD9]">
                  <span className="tabular-nums">
                    {project.id} · {project.category.toUpperCase()}
                  </span>
                  <span className="tabular-nums">{project.year}</span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F7FAFC]">
                      {project.title}
                    </h3>
                    <p className="font-mono text-xs text-[#B8CCD9]">
                      {project.role}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="mt-1 h-4 w-4 shrink-0 text-[#B8CCD9] group-hover:text-[#CBFF00]"
                    aria-hidden="true"
                  />
                </div>

                <p className="pt-1 font-mono text-xs text-[#B8CCD9]">
                  {project.stack.slice(0, 3).join(" / ")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
