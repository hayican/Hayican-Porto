"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useThree } from "@react-three/fiber";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import * as THREE from "three";
import { getSceneUIState, subscribeSceneUI } from "@/lib/sceneState";

export function PostEffects() {
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);
  const width = useThree((s) => s.size.width);
  const chromaticOffset = useMemo(() => new THREE.Vector2(0.0014, 0.0014), []);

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
      <ChromaticAberration
        offset={chromaticOffset}
        radialModulation={true}
        modulationOffset={0.35}
      />
      <Noise opacity={0.035} />
      <Vignette eskil={false} offset={0.24} darkness={0.62} />
    </EffectComposer>
  );
}
