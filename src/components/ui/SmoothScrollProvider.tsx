"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import {
  sceneMotion,
  setSceneUIState,
  type RouteKind,
  type SectionId,
} from "@/lib/sceneState";
import { useSceneUI } from "./useSceneUI";

const SECTION_IDS: SectionId[] = ["hero", "about", "work", "contact"];
const DESKTOP_MIN_WIDTH = 768;

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function updateScrollMetrics() {
  const doc = document.documentElement;
  const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
  sceneMotion.scrollProgress = clamp01(window.scrollY / maxScroll);

  const heroEl = document.getElementById("hero");
  if (heroEl) {
    const rect = heroEl.getBoundingClientRect();
    sceneMotion.heroProgress = clamp01(-rect.top / Math.max(rect.height, 1));
  } else {
    sceneMotion.heroProgress = 0;
  }

  const workEl = document.getElementById("work");
  if (workEl) {
    const rect = workEl.getBoundingClientRect();
    const total = Math.max(rect.height + window.innerHeight, 1);
    sceneMotion.workProgress = clamp01((window.innerHeight - rect.top) / total);
  } else {
    sceneMotion.workProgress = 0;
  }
}

export function SmoothScrollProvider({
  children,
  route = "home",
}: {
  children: React.ReactNode;
  route?: RouteKind;
}) {
  const { reducedMotion } = useSceneUI();

  useEffect(() => {
    setSceneUIState({ activeRoute: route });
  }, [route]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setSceneUIState({ reducedMotion: true });
    }
    const handleChange = (event: MediaQueryListEvent) => {
      setSceneUIState({ reducedMotion: event.matches });
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      sceneMotion.pointerX = 0;
      sceneMotion.pointerY = 0;
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      sceneMotion.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      sceneMotion.pointerY = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [reducedMotion]);

  useEffect(() => {
    updateScrollMetrics();

    const useLenis =
      !reducedMotion && window.innerWidth >= DESKTOP_MIN_WIDTH;

    let lenis: Lenis | null = null;
    let rafId = 0;

    if (useLenis) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", updateScrollMetrics);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    window.addEventListener("scroll", updateScrollMetrics, { passive: true });
    window.addEventListener("resize", updateScrollMetrics, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScrollMetrics);
      window.removeEventListener("resize", updateScrollMetrics);
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (route !== "home") return;

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let topEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (
            !topEntry ||
            entry.intersectionRatio > topEntry.intersectionRatio
          ) {
            topEntry = entry;
          }
        }
        if (topEntry) {
          setSceneUIState({
            activeSection: topEntry.target.id as SectionId,
          });
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: [0, 0.2, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [route]);

  return <>{children}</>;
}
