"use client";

export function ViewportEdgeBlur() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-24 bg-gradient-to-b from-[var(--bg-void)]/75 via-[var(--bg-base)]/28 to-transparent backdrop-blur-md"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 38%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 38%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-24 bg-gradient-to-t from-[var(--bg-void)]/75 via-[var(--bg-base)]/28 to-transparent backdrop-blur-md"
        style={{
          WebkitMaskImage:
            "linear-gradient(to top, black 0%, black 38%, transparent 100%)",
          maskImage:
            "linear-gradient(to top, black 0%, black 38%, transparent 100%)",
        }}
      />
    </>
  );
}
