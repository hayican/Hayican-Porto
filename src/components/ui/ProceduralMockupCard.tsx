import type { ProjectItem } from "@/data/projects";

type ProceduralMockupCardProps = {
  project: Pick<ProjectItem, "id" | "title" | "category" | "mockup">;
  imageSrc?: string;
  aspect?: "video" | "wide" | "square";
  fit?: "cover" | "contain";
  compact?: boolean;
  label?: string;
  className?: string;
};

const ASPECT_CLASSES = {
  video: "aspect-[16/10]",
  wide: "aspect-[16/9]",
  square: "aspect-square",
};

export function ProceduralMockupCard({
  project,
  imageSrc,
  aspect = "video",
  fit = "cover",
  compact = false,
  label,
  className = "",
}: ProceduralMockupCardProps) {
  const src = imageSrc ?? project.mockup.cover;

  if (src) {
    const isContain = fit === "contain";
    return (
      <div
        className={[
          "relative overflow-hidden rounded-lg border border-[var(--border-subtle)]",
          isContain ? "bg-[#061119]" : "bg-[var(--bg-surface)]",
          ASPECT_CLASSES[aspect],
          className,
        ].join(" ")}
      >
        <img
          src={src}
          alt={`${project.title} preview`}
          loading="lazy"
          className={
            isContain
              ? "h-full w-full object-contain"
              : "h-full w-full object-cover"
          }
        />
      </div>
    );
  }

  const isMobile = project.category === "Mobile";
  const isFullstack = project.category === "Fullstack";

  return (
    <div
      aria-label={`${project.title} ${project.category} blueprint preview`}
      className={[
        "relative overflow-hidden rounded-lg border border-[var(--border-subtle)] select-none",
        ASPECT_CLASSES[aspect],
        className,
      ].join(" ")}
      style={{
        backgroundImage: [
          "linear-gradient(to right, rgba(247, 250, 252, 0.045) 1px, transparent 1px)",
          "linear-gradient(to bottom, rgba(247, 250, 252, 0.045) 1px, transparent 1px)",
          "linear-gradient(135deg, #0D2232 0%, #102C40 100%)",
        ].join(", "),
        backgroundSize: compact
          ? "20px 20px, 20px 20px, 100% 100%"
          : "28px 28px, 28px 28px, 100% 100%",
      }}
    >
      {/* Top metadata bar */}
      <div
        className={[
          "relative z-10 flex items-center justify-between",
          compact ? "px-3 pt-2.5" : "px-4 pt-3.5 sm:px-5 sm:pt-4",
        ].join(" ")}
      >
        <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--text-secondary)]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)]"
          />
          {label ?? project.category}
        </span>
        <span className="font-mono text-[11px] tracking-[0.12em] text-[var(--text-secondary)]/70">
          SPEC // {project.id}
        </span>
      </div>

      {/* Large translucent index */}
      <span
        aria-hidden="true"
        className={[
          "pointer-events-none absolute -bottom-3 right-3 font-display font-extrabold leading-none tracking-[-0.05em] text-[var(--text-primary)]/[0.06]",
          compact ? "text-6xl" : "text-8xl sm:text-9xl",
        ].join(" ")}
      >
        {project.id}
      </span>

      {/* Minimal device silhouette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center px-6 pt-6"
      >
        {isMobile ? (
          <div
            className={[
              "flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-void)]/55 p-2 shadow-lg",
              compact ? "h-[68%] w-[34%]" : "h-[70%] w-[30%] max-w-[140px]",
            ].join(" ")}
          >
            <div className="mx-auto mb-2 h-1 w-7 rounded-full bg-[var(--border-strong)]" />
            <div className="flex-1 space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/45 p-2">
              <div className="h-2 w-2/3 rounded-sm bg-[var(--text-primary)]/20" />
              <div className="h-1.5 w-full rounded-sm bg-[var(--text-primary)]/10" />
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <div className="h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-void)]/40" />
                <div className="h-7 rounded border border-[var(--border-accent)]/50 bg-[var(--accent-lime-dim)]" />
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex h-[66%] w-[78%] max-w-[360px] items-end justify-center">
            <div className="flex h-full w-full flex-col rounded-lg border border-[var(--border-strong)] bg-[var(--bg-void)]/55 p-2 shadow-lg">
              <div className="mb-2 flex items-center gap-1.5 border-b border-[var(--border-subtle)] pb-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)]/80" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]/25" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]/25" />
                <span className="ml-2 h-1.5 w-16 rounded-full bg-[var(--text-primary)]/10" />
              </div>
              <div className="grid flex-1 grid-cols-12 gap-2">
                <div className="col-span-3 space-y-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]/35 p-1.5">
                  <div className="h-1.5 w-4/5 rounded-sm bg-[var(--text-primary)]/20" />
                  <div className="h-1.5 w-3/5 rounded-sm bg-[var(--text-primary)]/10" />
                  <div className="h-1.5 w-2/3 rounded-sm bg-[var(--text-primary)]/10" />
                </div>
                <div className="col-span-9 flex flex-col gap-1.5">
                  <div className="h-2/5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50" />
                  <div className="grid flex-1 grid-cols-2 gap-1.5">
                    <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]/35" />
                    <div className="rounded border border-[var(--border-accent)]/40 bg-[var(--accent-lime-dim)]/60" />
                  </div>
                </div>
              </div>
            </div>

            {isFullstack && !compact && (
              <div className="absolute -bottom-2 -right-3 hidden h-[72%] w-[24%] flex-col rounded-xl border border-[var(--border-strong)] bg-[var(--bg-void)]/85 p-1.5 shadow-xl sm:flex">
                <div className="mx-auto mb-1.5 h-0.5 w-4 rounded-full bg-[var(--border-strong)]" />
                <div className="flex-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]/45" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
