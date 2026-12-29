"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  getSceneUIState,
  sceneMotion,
  subscribeSceneUI,
} from "@/lib/sceneState";

const MODEL_PATH = "/models/liquid-sculpture.glb";

interface ShaderUniforms {
  uTime: { value: number };
  uPointer: { value: THREE.Vector2 };
  uMotion: { value: number };
}

export function LiquidSculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(MODEL_PATH, true);
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);

  const uniformsRef = useRef<ShaderUniforms>({
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uMotion: { value: 1 },
  });

  const geometry = useMemo(() => {
    let found: THREE.BufferGeometry | null = null;
    scene.traverse((child) => {
      if (!found && (child as THREE.Mesh).isMesh) {
        found = (child as THREE.Mesh).geometry;
      }
    });
    return found;
  }, [scene]);

  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#102C40"),
      metalness: 0.42,
      roughness: 0.1,
      ior: 1.5,
      transmission: 0.52,
      thickness: 0.9,
      attenuationColor: new THREE.Color("#102C40"),
      attenuationDistance: 1.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 0.95,
      envMapIntensity: 1.45,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniformsRef.current.uTime;
      shader.uniforms.uPointer = uniformsRef.current.uPointer;
      shader.uniforms.uMotion = uniformsRef.current.uMotion;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uMotion;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          if (uMotion > 0.01) {
            float t = uTime * 0.65;
            float w1 = sin(transformed.y * 2.1 + t) * cos(transformed.x * 1.7 - t * 0.8);
            float w2 = sin(transformed.z * 2.6 - t * 0.9 + transformed.y * 1.3);
            float pDist = length(transformed.xy - uPointer * 1.15);
            float ripple = sin(pDist * 4.5 - uTime * 2.2) * exp(-pDist * 1.35) * 0.028;
            float disp = ((w1 * 0.026 + w2 * 0.016) + ripple) * uMotion;
            transformed += normal * disp;
          }`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uTime;
          uniform float uMotion;`
        )
        .replace(
          "#include <dithering_fragment>",
          `vec3 viewDirF = normalize(vViewPosition);
          vec3 normF = normalize(vNormal);
          float fresnel = pow(1.0 - clamp(abs(dot(normF, viewDirF)), 0.0, 1.0), 3.4);
          float causticPulse = 0.82 + 0.18 * sin(uTime * 1.1 * uMotion + normF.y * 4.0);
          vec3 limeRim = vec3(0.796, 1.0, 0.0) * fresnel * 0.44 * causticPulse;
          vec3 iceGlint = vec3(0.969, 0.980, 0.988) * pow(fresnel, 2.2) * 0.16;
          gl_FragColor.rgb += limeRim + iceGlint;
          #include <dithering_fragment>`
        );
    };

    mat.customProgramCacheKey = () => "hayican-liquid-glass-4d-v1";
    return mat;
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useEffect(() => {
    uniformsRef.current.uMotion.value = ui.reducedMotion ? 0 : 1;
  }, [ui.reducedMotion]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const currentUI = getSceneUIState();
    const reduced = currentUI.reducedMotion;

    if (!reduced) {
      uniformsRef.current.uTime.value += dt;
      uniformsRef.current.uPointer.value.x = THREE.MathUtils.damp(
        uniformsRef.current.uPointer.value.x,
        sceneMotion.pointerX,
        4.5,
        dt
      );
      uniformsRef.current.uPointer.value.y = THREE.MathUtils.damp(
        uniformsRef.current.uPointer.value.y,
        sceneMotion.pointerY,
        4.5,
        dt
      );
    }

    const tuckAway =
      currentUI.activeRoute === "project" ||
      (currentUI.activeSection === "work" && currentUI.workViewMode === "3d");

    const heroP = THREE.MathUtils.clamp(sceneMotion.heroProgress, 0, 1);
    const aboutSpin = THREE.MathUtils.clamp(sceneMotion.aboutSpin, 0, 1);
    const aboutP = THREE.MathUtils.clamp(sceneMotion.aboutProgress, 0, 1);
    const inAbout = currentUI.activeSection === "about" || aboutP > 0.001;
    const pastAbout =
      currentUI.activeSection === "work" || currentUI.activeSection === "contact";

    // Hero -> About: shrink slightly (1.0 -> 0.76) and stay centered for text arcs + stack vortex.
    // Past About: recede gracefully.
    let targetScale = THREE.MathUtils.lerp(1.0, 0.76, Math.max(heroP, aboutSpin));
    let targetZ = THREE.MathUtils.lerp(0.0, -0.55, Math.max(heroP, aboutSpin));
    let targetX = 0;

    if (tuckAway) {
      targetScale = 0.18;
      targetZ = -5.8;
    } else if (pastAbout && !inAbout) {
      targetScale = 0.56;
      targetZ = -2.8;
      targetX = 0.45;
    }

    const floatY = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.07;
    const targetY = tuckAway ? -0.6 : floatY - (inAbout ? 0.06 : heroP * 0.12);

    const pointerTiltY = reduced ? 0 : sceneMotion.pointerX * 0.26;
    const pointerTiltX = reduced ? 0 : -sceneMotion.pointerY * 0.16;
    const idleSpin = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.14;

    // One full 360-degree spin on entering /02 Capabilities + subtle follow spin during vortex
    const spinRadians = aboutSpin * Math.PI * 2 + sceneMotion.aboutVortex * 0.65;
    const targetRotY = idleSpin + pointerTiltY + spinRadians;
    const targetRotX = pointerTiltX + Math.sin(aboutSpin * Math.PI) * 0.14;

    const speed = reduced ? 12 : 4.2;
    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, speed, dt);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, speed, dt);
    group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, speed, dt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, speed, dt);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, speed, dt);

    const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, speed, dt);
    group.scale.setScalar(nextScale);
    group.visible = nextScale > 0.22;
  });

  if (!geometry) return null;

  return (
    <group ref={groupRef}>
      <mesh name="LiquidSculpture" geometry={geometry} material={material} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH, true);
