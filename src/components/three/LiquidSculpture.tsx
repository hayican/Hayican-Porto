"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshTransmissionMaterial, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  getSceneUIState,
  sceneMotion,
  subscribeSceneUI,
} from "@/lib/sceneState";

const MODEL_PATH = "/models/liquid-sculpture.glb";

const RIM_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vNormalView = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uIntensity;
  uniform float uIsLight;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vec3 n = normalize(vNormalView);
    vec3 v = normalize(vViewPos);
    float rim = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.6) * uIntensity;
    vec3 lime = vec3(0.796, 1.0, 0.0);
    // Additive on dark bg, straight alpha on light bg so #CBFF00 does not wash to white
    gl_FragColor = vec4(mix(lime * rim, lime, uIsLight), rim);
  }
`;

export function LiquidSculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(MODEL_PATH, true);
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);
  const reduced = ui.reducedMotion;
  const isLight = ui.theme === "light";

  const geometry = useMemo(() => {
    let found: THREE.BufferGeometry | null = null;
    scene.traverse((child) => {
      if (!found && (child as THREE.Mesh).isMesh) {
        found = (child as THREE.Mesh).geometry;
      }
    });
    return found;
  }, [scene]);

  const rimMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RIM_VERTEX_SHADER,
        fragmentShader: RIM_FRAGMENT_SHADER,
        uniforms: {
          uIntensity: { value: 0.78 },
          uIsLight: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    rimMaterial.uniforms.uIntensity.value = isLight ? 0.75 : 0.78;
    rimMaterial.uniforms.uIsLight.value = isLight ? 1 : 0;
    rimMaterial.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    rimMaterial.needsUpdate = true;
  }, [rimMaterial, isLight]);

  useEffect(() => {
    return () => {
      rimMaterial.dispose();
    };
  }, [rimMaterial]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const currentUI = getSceneUIState();
    const isReduced = currentUI.reducedMotion;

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

    const floatY = isReduced ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.07;
    const baseY = floatY - (inAbout ? 0.06 : heroP * 0.12);
    const targetY = THREE.MathUtils.lerp(baseY, 0, diveEased);

    const pointerTiltY = isReduced ? 0 : sceneMotion.pointerX * 0.26 * (1 - diveEased);
    const pointerTiltX = isReduced ? 0 : -sceneMotion.pointerY * 0.16 * (1 - diveEased);
    const idleSpin = isReduced ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.14 * (1 - diveEased);

    // One full 360-degree spin on entering /02 Capabilities + align straight front-on for dive
    const spinRadians = aboutSpin * Math.PI * 2 + sceneMotion.aboutVortex * 0.65;
    const frontAligned = Math.round(spinRadians / (Math.PI * 2)) * Math.PI * 2;
    const targetRotY = idleSpin + pointerTiltY + THREE.MathUtils.lerp(spinRadians, frontAligned, diveEased);
    const targetRotX = pointerTiltX + Math.sin(aboutSpin * Math.PI) * 0.14 * (1 - diveEased);

    const speed = isReduced ? 14 : dive > 0 ? 10 : 4.2;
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
      <mesh name="LiquidSculpture" geometry={geometry}>
        <MeshTransmissionMaterial
          transmission={isLight ? 0.96 : 0.86}
          opacity={1}
          transparent={false}
          roughness={isLight ? 0.28 : 0.22}
          anisotropicBlur={0.35}
          thickness={1.2}
          ior={1.38}
          chromaticAberration={0.035}
          distortion={reduced ? 0 : 0.22}
          distortionScale={0.35}
          temporalDistortion={reduced ? 0 : 0.1}
          color={isLight ? "#FFFFFF" : "#142C3D"}
          attenuationColor={isLight ? "#DCEAF2" : "#0A1C29"}
          attenuationDistance={isLight ? 6.5 : 2.4}
          envMapIntensity={isLight ? 0.55 : 0.85}
          samples={6}
          resolution={512}
          backside={false}
        />
      </mesh>
      <mesh
        geometry={geometry}
        material={rimMaterial}
        scale={1.003}
        renderOrder={1}
      />
    </group>
  );
}

useGLTF.preload(MODEL_PATH, true);
