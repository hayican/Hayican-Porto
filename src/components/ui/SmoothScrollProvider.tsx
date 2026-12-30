"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  sceneMotion,
  setSceneUIState,
  type RouteKind,
  type SectionId,
} from "@/lib/sceneState";
import { useSceneUI } from "./useSceneUI";

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS: SectionId[] = ["hero", "about", "work", "contact"];
const DESKTOP_MIN_WIDTH = 768;

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function updateScrollMetrics(route: RouteKind) {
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
    sceneMotion.workEnter = clamp01(
      (window.innerHeight - rect.top) / Math.max(window.innerHeight, 1),
    );
    sceneMotion.workProgress = clamp01((window.innerHeight - rect.top) / total);
  } else {
    sceneMotion.workEnter = 0;
    sceneMotion.workProgress = 0;
  }

  if (route !== "home") {
    sceneMotion.contactEnter = 0;
  } else {
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      const contactRect = contactEl.getBoundingClientRect();
      sceneMotion.contactEnter = clamp01(
        (window.innerHeight - contactRect.top) /
          Math.max(window.innerHeight, 1),
      );
    } else {
      sceneMotion.contactEnter = 0;
    }
  }

  let current: SectionId = "hero";
  if (route === "home") {
    const midline = window.innerHeight * 0.45;
    if (window.scrollY >= maxScroll - 24) {
      current = "contact";
    } else {
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= midline) {
          current = id;
        }
      }
    }
  }

  const darkZone =
    route === "project" ||
    current === "contact" ||
    sceneMotion.workEnter >= 0.52;
  setSceneUIState(
    route === "home" ? { activeSection: current, darkZone } : { darkZone },
  );
}

export function SmoothScrollProvider({
  children,
  route = "home",
}: {
  children: React.ReactNode;
  route?: RouteKind;
}) {
  const { reducedMotion } = useSceneUI();
  const didInitialResetRef = useRef(false);

  useEffect(() => {
    setSceneUIState(
      route === "project"
        ? { activeRoute: route, darkZone: true }
        : { activeRoute: route },
    );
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
    const sync = () => updateScrollMetrics(route);
    let shouldResetToTop = false;

    if (route === "home" && !didInitialResetRef.current) {
      didInitialResetRef.current = true;
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      const navEntry = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const isReload = navEntry?.type === "reload";
      shouldResetToTop = isReload || !window.location.hash;

      if (shouldResetToTop) {
        if (isReload && window.location.hash) {
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search,
          );
        }
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant" as ScrollBehavior,
        });
      }
    }

    sync();

    const useLenis =
      !reducedMotion && window.innerWidth >= DESKTOP_MIN_WIDTH;

    let lenis: Lenis | null = null;
    let rafId = 0;
    let resetRafId = 0;

    if (useLenis) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      if (shouldResetToTop) {
        lenis.scrollTo(0, { immediate: true });
      }

      lenis.on("scroll", () => {
        sync();
        ScrollTrigger.update();
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    if (shouldResetToTop) {
      resetRafId = window.requestAnimationFrame(() => {
        sync();
        ScrollTrigger.refresh();
      });
    }

    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });

    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      if (resetRafId) window.cancelAnimationFrame(resetRafId);
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [reducedMotion, route]);

  return <>{children}</>;
}
