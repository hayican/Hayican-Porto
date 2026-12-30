"use client";

import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import * as THREE from "three";
import {
  getSceneUIState,
  sceneMotion,
  setSceneUIState,
  subscribeSceneUI,
} from "@/lib/sceneState";
import { StudioEnvironment } from "./StudioEnvironment";
import { HeroWordmark3D } from "./HeroWordmark3D";
import { LiquidSculpture } from "./LiquidSculpture";
import { PostEffects } from "./PostEffects";
import { ProjectStage3D } from "./ProjectStage3D";
import { StackVortex3D } from "./StackVortex3D";

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

const LIGHT_BG = new THREE.Color("#F7FAFC");
const DARK_BG = new THREE.Color("#061119");

function DynamicBackground() {
  const { scene } = useThree();
  const bgColRef = useRef(LIGHT_BG.clone());
  const darkFactorRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const ui = getSceneUIState();
    const targetDark =
      ui.activeRoute === "project" || ui.activeSection === "contact"
        ? 1
        : THREE.MathUtils.clamp((sceneMotion.workEnter - 0.3) / 0.38, 0, 1);

    darkFactorRef.current = THREE.MathUtils.damp(
      darkFactorRef.current,
      targetDark,
      7.5,
      dt
    );
    bgColRef.current.copy(LIGHT_BG).lerp(DARK_BG, darkFactorRef.current);
    scene.background = bgColRef.current;
  });

  return null;
}

function LoadProgressTracker() {
  const { active, progress } = useProgress();

  useEffect(() => {
    const clamped = Math.min(100, Math.max(0, Math.round(progress)));
    if (!active && progress >= 100) {
      setSceneUIState({ loadProgress: 100, isLoaded: true });
    } else if (clamped > 0) {
      setSceneUIState({ loadProgress: clamped });
    }
  }, [active, progress]);

  return null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return <div className="fixed inset-0 -z-10 bg-[#F7FAFC]" aria-hidden="true" />;
    }
    return this.props.children;
  }
}

export function SceneCanvas() {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const ok = isWebGLAvailable();
    setWebglReady(ok);
    if (!ok) {
      setSceneUIState({ loadProgress: 100, isLoaded: true });
      return;
    }

    // Safe fallback so preloader never stalls on cached or slow environments
    const timer = window.setTimeout(() => {
      if (!getSceneUIState().isLoaded) {
        setSceneUIState({ loadProgress: 100, isLoaded: true });
      }
    }, 3500);

    return () => window.clearTimeout(timer);
  }, []);

  if (webglReady === false) {
    return <div className="fixed inset-0 -z-10 bg-[#F7FAFC]" aria-hidden="true" />;
  }

  const interactiveStage =
    isDesktop &&
    ui.activeRoute === "home" &&
    (ui.activeSection === "work" ||
      (ui.activeSection === "about" && ui.aboutVortexActive));

  return (
    <CanvasErrorBoundary
      onError={() => setSceneUIState({ loadProgress: 100, isLoaded: true })}
    >
      <div
        className="fixed inset-0 h-full w-full"
        style={{
          zIndex: interactiveStage ? 5 : 0,
          pointerEvents: interactiveStage ? "auto" : "none",
        }}
        aria-hidden="true"
      >
        {webglReady && (
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 5.2], fov: 40, near: 0.1, far: 50 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
          >
            <DynamicBackground />
            <StudioEnvironment />
            <LoadProgressTracker />
            <Suspense fallback={null}>
              <HeroWordmark3D />
              <LiquidSculpture />
              <StackVortex3D />
              <ProjectStage3D />
            </Suspense>
            <PostEffects />
          </Canvas>
        )}
      </div>
    </CanvasErrorBoundary>
  );
}

export default SceneCanvas;
