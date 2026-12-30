"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getSceneUIState, sceneMotion } from "@/lib/sceneState";

const MODEL_PATH = "/models/liquid-sculpture.glb";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uReduced;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  varying vec3 vObjPos;

  void main() {
    float motion = 1.0 - uReduced;
    vec3 p = position;

    // 4D smooth organic breathing + localized pointer ripple
    float waveA = sin(p.y * 2.2 + uTime * 1.15) * cos(p.x * 1.8 - uTime * 0.85);
    float waveB = sin(p.z * 3.1 + p.y * 1.6 + uTime * 1.45);
    float breathe = (waveA * 0.022 + waveB * 0.012) * motion;
    float ripple =
      sin((p.x - uPointer.x * 1.4) * 3.0 + (p.y - uPointer.y * 1.4) * 2.6 - uTime * 2.1) *
      0.014 *
      motion;
    p += normal * (breathe + ripple);

    vec3 bentNormal = normalize(
      normal +
        vec3(
          cos(p.y * 2.2 + uTime * 1.15) * 0.06,
          sin(p.x * 1.8 - uTime * 0.85) * 0.06,
          0.0
        ) *
          motion
    );

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    vObjPos = p;
    vViewNormal = normalize(normalMatrix * bentNormal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  varying vec3 vObjPos;

  void main() {
    vec3 N = normalize(vViewNormal);
    vec3 V = normalize(vViewPos);

    // 3-point soft matte ceramic lighting + smooth crease AO shading
    vec3 keyL = normalize(vec3(-0.55, 0.70, 0.62));
    vec3 fillL = normalize(vec3(0.25, 0.92, 0.28));
    float key = smoothstep(-0.35, 1.0, dot(N, keyL));
    float fill = clamp(dot(N, fillL) * 0.5 + 0.5, 0.0, 1.0);
    float satin = pow(max(dot(N, normalize(keyL + V)), 0.0), 18.0);
    float ao = clamp(
      0.70 + 0.30 * smoothstep(-0.4, 0.85, N.y * 0.5 + N.z * 0.5) -
        0.18 * exp(-dot(vObjPos.xy, vObjPos.xy) * 2.2),
      0.32,
      1.0
    );

    float clayTone = clamp(key * 0.72 + fill * 0.28, 0.0, 1.0) * ao;

    // Deep obsidian-navy ceramic clay (#06111B creases -> #102C40 mid -> #1E4D6E highlight)
    vec3 shadow = vec3(0.0018, 0.0056, 0.0110);
    vec3 mid = vec3(0.0052, 0.0252, 0.0513);
    vec3 hi = vec3(0.0130, 0.0742, 0.1559);
    vec3 clayCol = mix(shadow, mid, smoothstep(0.0, 0.58, clayTone));
    clayCol = mix(clayCol, hi, smoothstep(0.52, 1.0, clayTone));
    clayCol += vec3(0.06, 0.12, 0.18) * satin;

    // Vivid neon #CBFF00 Fresnel rim clinging to the sculpted sides
    float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);
    float rimAmt = smoothstep(0.18, 0.85, rim) * 0.88;
    vec3 col = mix(clayCol, vec3(0.796, 1.0, 0.0), rimAmt);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function LiquidSculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const introRef = useRef(0);
  const { scene } = useGLTF(MODEL_PATH, "/draco/");

  const geometry = useMemo(() => {
    let found: THREE.BufferGeometry | null = null;
    scene.traverse((child) => {
      if (!found && (child as THREE.Mesh).isMesh) {
        found = (child as THREE.Mesh).geometry;
      }
    });
    return found;
  }, [scene]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uReduced: { value: 0 },
        },
        transparent: false,
        depthWrite: true,
      }),
    []
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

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

    if (isReduced) {
      introRef.current = 1;
    } else if (currentUI.isLoaded && introRef.current < 1) {
      introRef.current = Math.min(1, introRef.current + dt / 0.9);
    }
    const intro = 1 - Math.pow(1 - introRef.current, 3);

    const inAbout = currentUI.activeSection === "about" || aboutP > 0.001;
    // Stage 2 (workEnter 0.28 -> 0.68): fast snappy camera dive straight through the 3D H
    const dive = THREE.MathUtils.clamp((workEnter - 0.28) / 0.4, 0, 1);
    const diveEased = dive * dive * dive;

    // Hero -> About: shrink slightly (1.0 -> 0.76) and stay centered for text arcs + stack vortex.
    // Stage 1 (0.00..0.28): hold calm & centered while stack logos pixel-burn away.
    // Stage 2 (0.28..0.68): fast camera dive straight THROUGH center gap of the H.
    const introScale = THREE.MathUtils.lerp(0.78, 1.0, intro);
    const baseScale = THREE.MathUtils.lerp(1.0, 0.76, Math.max(heroP, aboutSpin)) * introScale;
    const baseZ = THREE.MathUtils.lerp(0.0, -0.55, Math.max(heroP, aboutSpin));
    const targetScale = THREE.MathUtils.lerp(baseScale, 3.2, diveEased);
    const targetZ = THREE.MathUtils.lerp(baseZ, 7.5, diveEased);
    const targetX = isReduced ? 0 : sceneMotion.pointerX * 0.12 * (1 - heroP) * (1 - diveEased);

    const floatY = isReduced ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.07;
    const pointerDriftY = isReduced ? 0 : sceneMotion.pointerY * 0.08 * (1 - heroP);
    const baseY = floatY + pointerDriftY - (inAbout ? 0.06 : heroP * 0.12);
    const targetY = THREE.MathUtils.lerp(baseY, 0, diveEased);

    const pointerTiltY = isReduced ? 0 : sceneMotion.pointerX * 0.26 * (1 - diveEased);
    const pointerTiltX = isReduced ? 0 : -sceneMotion.pointerY * 0.16 * (1 - diveEased);
    const idleSpin = isReduced ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.14 * (1 - diveEased);
    const introRotY = THREE.MathUtils.lerp(0.55, 0, intro) * (1 - diveEased);

    // Full 360-deg spin on Capabilities entry + full 360-deg spin on Stack vortex entry
    const aboutVortex = THREE.MathUtils.clamp(sceneMotion.aboutVortex, 0, 1);
    const vortexEased = aboutVortex * aboutVortex * (3 - 2 * aboutVortex);
    const spinRadians = aboutSpin * Math.PI * 2 + vortexEased * Math.PI * 2;
    const frontAligned = Math.round(spinRadians / (Math.PI * 2)) * Math.PI * 2;
    const targetRotY = introRotY + idleSpin + pointerTiltY + THREE.MathUtils.lerp(spinRadians, frontAligned, diveEased);
    const targetRotX =
      pointerTiltX +
      (Math.sin(aboutSpin * Math.PI) * 0.14 + Math.sin(aboutVortex * Math.PI) * 0.1) *
        (1 - diveEased);

    const speed = isReduced ? 14 : dive > 0 ? 10 : 4.2;
    group.visible = true;
    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, speed, dt);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, speed, dt);
    group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, speed, dt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, speed, dt);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, speed, dt);

    const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, speed, dt);
    group.scale.setScalar(nextScale);

    material.uniforms.uTime.value = isReduced ? 0 : state.clock.elapsedTime;
    material.uniforms.uPointer.value.set(sceneMotion.pointerX, sceneMotion.pointerY);
    material.uniforms.uReduced.value = isReduced ? 1 : 0;
  });

  if (!geometry) return null;

  return (
    <group ref={groupRef}>
      <mesh name="LiquidSculpture" geometry={geometry} material={material} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH, "/draco/");
