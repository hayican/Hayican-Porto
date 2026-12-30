"use client";

const BLUR_STEPS = [
  { blur: "2px", stopA: "75%", stopB: "100%" },
  { blur: "6px", stopA: "52%", stopB: "82%" },
  { blur: "14px", stopA: "32%", stopB: "62%" },
  { blur: "24px", stopA: "14%", stopB: "42%" },
] as const;

const TOP_FADE =
  "linear-gradient(to bottom, rgba(247, 250, 252, 0.82) 0%, rgba(247, 250, 252, 0.28) 52%, transparent 100%)";
const BOTTOM_FADE =
  "linear-gradient(to top, rgba(247, 250, 252, 0.82) 0%, rgba(247, 250, 252, 0.28) 52%, transparent 100%)";

export function ViewportEdgeBlur() {
  return (
    <>
      {/* Top progressive optical blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-24"
      >
        {BLUR_STEPS.map((step) => {
          const mask = `linear-gradient(to bottom, black 0%, black ${step.stopA}, transparent ${step.stopB})`;
          return (
            <div
              key={`top-${step.blur}`}
              className="absolute inset-0"
              style={{
                backdropFilter: `blur(${step.blur})`,
                WebkitBackdropFilter: `blur(${step.blur})`,
                maskImage: mask,
                WebkitMaskImage: mask,
              }}
            />
          );
        })}
        <div
          className="absolute inset-0"
          style={{ backgroundImage: TOP_FADE }}
        />
      </div>

      {/* Bottom progressive optical blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-24"
      >
        {BLUR_STEPS.map((step) => {
          const mask = `linear-gradient(to top, black 0%, black ${step.stopA}, transparent ${step.stopB})`;
          return (
            <div
              key={`bottom-${step.blur}`}
              className="absolute inset-0"
              style={{
                backdropFilter: `blur(${step.blur})`,
                WebkitBackdropFilter: `blur(${step.blur})`,
                maskImage: mask,
                WebkitMaskImage: mask,
              }}
            />
          );
        })}
        <div
          className="absolute inset-0"
          style={{ backgroundImage: BOTTOM_FADE }}
        />
      </div>
    </>
  );
}
