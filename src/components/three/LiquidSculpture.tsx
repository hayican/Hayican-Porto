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
      metalness: 0.16,
      roughness: 0.24,
      ior: 1.45,
      transmission: 0.84,
      thickness: 1.6,
      attenuationColor: new THREE.Color("#102C40"),
      attenuationDistance: 2.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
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

    const heroP = THREE.MathUtils.clamp(sceneMotion.heroProgress, 0, 1);
    const aboutSpin = THREE.MathUtils.clamp(sceneMotion.aboutSpin, 0, 1);
    const aboutP = THREE.MathUtils.clamp(sceneMotion.aboutProgress, 0, 1);
    const workEnter = THREE.MathUtils.clamp(sceneMotion.workEnter, 0, 1);
    const hardHide =
      workEnter >= 0.68 ||
      currentUI.activeSection === "contact" ||
      currentUI.activeRoute === "project";

    if (hardHide) {
      group.visible = false;
      return;
    }

    const inAbout = currentUI.activeSection === "about" || aboutP > 0.001;
    // Stage 2 (workEnter 0.28 -> 0.68): fast snappy camera dive straight through the 3D H
    const dive = THREE.MathUtils.clamp((workEnter - 0.28) / 0.4, 0, 1);
    const diveEased = dive * dive * dive;

    // Hero -> About: shrink slightly (1.0 -> 0.76) and stay centered for text arcs + stack vortex.
    // Stage 1 (0.00..0.28): hold calm & centered while stack logos pixel-burn away.
    // Stage 2 (0.28..0.68): fast camera dive straight THROUGH center gap of the H.
    const baseScale = THREE.MathUtils.lerp(1.0, 0.76, Math.max(heroP, aboutSpin));
    const baseZ = THREE.MathUtils.lerp(0.0, -0.55, Math.max(heroP, aboutSpin));
    const targetScale = THREE.MathUtils.lerp(baseScale, 3.2, diveEased);
    const targetZ = THREE.MathUtils.lerp(baseZ, 7.5, diveEased);
    const targetX = 0;

    const floatY = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.07;
    const baseY = floatY - (inAbout ? 0.06 : heroP * 0.12);
    const targetY = THREE.MathUtils.lerp(baseY, 0, diveEased);

    const pointerTiltY = reduced ? 0 : sceneMotion.pointerX * 0.26 * (1 - diveEased);
    const pointerTiltX = reduced ? 0 : -sceneMotion.pointerY * 0.16 * (1 - diveEased);
    const idleSpin = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.14 * (1 - diveEased);

    // One full 360-degree spin on entering /02 Capabilities + align straight front-on for dive
    const spinRadians = aboutSpin * Math.PI * 2 + sceneMotion.aboutVortex * 0.65;
    const frontAligned = Math.round(spinRadians / (Math.PI * 2)) * Math.PI * 2;
    const targetRotY = idleSpin + pointerTiltY + THREE.MathUtils.lerp(spinRadians, frontAligned, diveEased);
    const targetRotX = pointerTiltX + Math.sin(aboutSpin * Math.PI) * 0.14 * (1 - diveEased);

    const speed = reduced ? 14 : dive > 0 ? 10 : 4.2;
    group.visible = true;
    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, speed, dt);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, speed, dt);
    group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, speed, dt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, speed, dt);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, speed, dt);

    const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, speed, dt);
    group.scale.setScalar(nextScale);
  });

  if (!geometry) return null;

  return (
    <group ref={groupRef}>
      <mesh name="LiquidSculpture" geometry={geometry} material={material} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH, true);
