export type SectionId = "hero" | "about" | "work" | "contact";
export type WorkViewMode = "3d" | "list";
export type RouteKind = "home" | "project";
export type ThemeMode = "dark" | "light";

export interface SceneUIState {
  activeSection: SectionId;
  workViewMode: WorkViewMode;
  hoveredProjectIndex: number | null;
  hoveredStackId: string | null;
  aboutVortexActive: boolean;
  activeRoute: RouteKind;
  theme: ThemeMode;
  darkZone: boolean;
  reducedMotion: boolean;
  loadProgress: number;
  isLoaded: boolean;
}

/**
 * High-frequency mutable motion state read directly inside R3F useFrame()
 * with zero React re-renders.
 */
export const sceneMotion = {
  scrollProgress: 0, // 0..1 whole-page scroll
  heroProgress: 0,   // 0..1 hero -> about transition
  aboutProgress: 0,  // 0..1 overall /02 capabilities scrubbed timeline
  aboutSpin: 0,      // 0..1 entry 360-deg spin + slight shrink
  aboutVortex: 0,    // 0..1 stack vortex emergence & spiral
  workEnter: 0,      // 0..1 continuous ABOUT -> WORK portal dive-through transition
  contactEnter: 0,   // 0..1 progress as #contact enters viewport
  workProgress: 0,   // 0..1 selected work scroll progress
  pointerX: 0,       // -1..1 normalized cursor X
  pointerY: 0,       // -1..1 normalized cursor Y
};

let uiState: SceneUIState = {
  activeSection: "hero",
  workViewMode: "3d",
  hoveredProjectIndex: null,
  hoveredStackId: null,
  aboutVortexActive: false,
  activeRoute: "home",
  theme: "light",
  darkZone: false,
  reducedMotion: false,
  loadProgress: 0,
  isLoaded: false,
};

const listeners = new Set<() => void>();

export function getSceneUIState(): SceneUIState {
  return uiState;
}

export function setSceneUIState(patch: Partial<SceneUIState>): void {
  let changed = false;
  for (const key of Object.keys(patch) as (keyof SceneUIState)[]) {
    if (uiState[key] !== patch[key]) {
      changed = true;
      break;
    }
  }
  if (!changed) return;
  uiState = { ...uiState, ...patch };
  listeners.forEach((fn) => fn());
}

export function subscribeSceneUI(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
