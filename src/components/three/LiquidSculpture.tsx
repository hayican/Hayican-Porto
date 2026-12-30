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
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uReduced;
  uniform float uIsLight;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  varying vec3 vObjPos;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += vnoise(p) * a;
      p = p * 2.03 + vec3(13.1, 7.7, 5.3);
      a *= 0.5;
    }
    return v;
  }

  vec3 thermalRamp(float t) {
    vec3 c0 = vec3(0.0015, 0.0022, 0.0030); // #05070A
    vec3 c1 = vec3(0.0, 0.091, 1.0);         // #0055FF
    vec3 c2 = vec3(0.90, 0.94, 0.96);        // #F7FAFC
    vec3 c3 = vec3(1.0, 0.102, 0.0);         // #FF5A00
    vec3 c4 = vec3(0.76, 1.0, 0.0);          // #E2FF00

    vec3 col = mix(c0, c1, smoothstep(0.00, 0.25, t));
    col = mix(col, c2, smoothstep(0.25, 0.50, t));
    col = mix(col, c3, smoothstep(0.50, 0.75, t));
    col = mix(col, c4, smoothstep(0.75, 0.92, t));
    return col;
  }

  void main() {
    vec3 N = normalize(vViewNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.6);

    // 3-point soft ceramic lighting + subtle crease AO shading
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

    // Dark matte obsidian-charcoal clay (#070D12 -> #15222E -> #283A4A)
    vec3 dShadow = vec3(0.003, 0.006, 0.009);
    vec3 dMid = vec3(0.011, 0.022, 0.036);
    vec3 dHi = vec3(0.034, 0.058, 0.090);
    vec3 darkClay = mix(dShadow, dMid, smoothstep(0.0, 0.55, clayTone));
    darkClay = mix(darkClay, dHi, smoothstep(0.45, 1.0, clayTone));
    darkClay += vec3(0.06, 0.095, 0.13) * (satin * 0.38 + fresnel * 0.55);

    // Light matte ceramic white clay (#C4D2DC -> #ECF2F6 -> #FFFFFF)
    vec3 lShadow = vec3(0.54, 0.63, 0.70);
    vec3 lMid = vec3(0.76, 0.82, 0.86);
    vec3 lHi = vec3(0.88, 0.90, 0.92);
    vec3 lightClay = mix(lShadow, lMid, smoothstep(0.0, 0.58, clayTone));
    lightClay = mix(lightClay, lHi, smoothstep(0.52, 1.0, clayTone));
    lightClay += vec3(0.06, 0.07, 0.08) * satin;

    vec3 clayCol = mix(darkClay, lightClay, uIsLight);

    // Organic noise-warped thermal wave sweep + subtle pointer wake
    float n1 = fbm(vObjPos * 1.45 + vec3(uTime * 0.16, -uTime * 0.12, uTime * 0.1));
    float n2 = fbm(vObjPos * 2.6 - vec3(uTime * 0.12, uTime * 0.18, -uTime * 0.08));

    float diag = vObjPos.y * 0.78 + vObjPos.x * 0.42 + (n1 - 0.5) * 1.15;
    float sweepCenter = sin(uTime * 0.42) * 1.05;
    float sweepMask = 1.0 - smoothstep(0.18, 0.54, abs(diag - sweepCenter));

    float ptrDist = length(vObjPos.xy - uPointer * vec2(0.95, 1.15)) + (n2 - 0.5) * 0.38;
    float ptrMask = (1.0 - smoothstep(0.20, 0.60, ptrDist)) * (1.0 - uReduced) * 0.85;

    float waveMask = clamp(max(sweepMask, ptrMask), 0.0, 1.0);

    float heatT = clamp(fresnel * 0.42 + (N.y * 0.5 + 0.5) * 0.28 + n2 * 0.52 - 0.12, 0.0, 1.0);
    vec3 thermalCol = thermalRamp(heatT);

    vec3 finalCol = mix(clayCol, thermalCol, waveMask * 0.92);
    finalCol = min(finalCol, vec3(0.95));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export function LiquidSculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(MODEL_PATH, true);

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
          uIsLight: { value: 0 },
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

    material.uniforms.uTime.value = isReduced ? 0 : state.clock.elapsedTime;
    material.uniforms.uPointer.value.set(sceneMotion.pointerX, sceneMotion.pointerY);
    material.uniforms.uReduced.value = isReduced ? 1 : 0;
    material.uniforms.uIsLight.value = currentUI.theme === "light" ? 1 : 0;
  });

  if (!geometry) return null;

  return (
    <group ref={groupRef}>
      <mesh name="LiquidSculpture" geometry={geometry} material={material} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH, true);
