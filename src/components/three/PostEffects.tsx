"use client";

import { useSyncExternalStore } from "react";
import { useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { getSceneUIState, subscribeSceneUI } from "@/lib/sceneState";

export function PostEffects() {
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);
  const width = useThree((s) => s.size.width);

  if (ui.reducedMotion || width < 768) {
    return null;
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.88}
        luminanceSmoothing={0.22}
        intensity={0.38}
      />
      <Noise opacity={0.035} />
      <Vignette eskil={false} offset={0.24} darkness={0.62} />
    </EffectComposer>
  );
}
