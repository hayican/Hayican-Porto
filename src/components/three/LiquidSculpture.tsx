"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useFBO, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getSceneUIState, sceneMotion } from "@/lib/sceneState";

const MODEL_PATH = "/models/liquid-sculpture.glb";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uReduced;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;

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
    vViewNormal = normalize(normalMatrix * bentNormal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uBackTex;
  uniform vec2 uResolution;
  uniform float uTime;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;

  vec3 sampleSplit(vec2 baseUv, vec2 refractBase, vec2 blurOffset) {
    vec2 uvR = clamp(baseUv + refractBase * 1.28 + blurOffset, vec2(0.002), vec2(0.998));
    vec2 uvG = clamp(baseUv + refractBase * 1.00 + blurOffset, vec2(0.002), vec2(0.998));
    vec2 uvB = clamp(baseUv + refractBase * 0.72 + blurOffset, vec2(0.002), vec2(0.998));
    return vec3(
      texture2D(uBackTex, uvR).r,
      texture2D(uBackTex, uvG).g,
      texture2D(uBackTex, uvB).b
    );
  }

  void main() {
    vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec3 N = normalize(vViewNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.4);

    // Normal-driven refraction + 9-tap frosted disc blur with RGB cassette/CD prism split
    vec2 refractBase = N.xy * 0.042;
    float r = 0.012;
    vec3 blurred = sampleSplit(screenUv, refractBase, vec2(0.0, 0.0)) * 2.0;
    blurred += sampleSplit(screenUv, refractBase, vec2(r, 0.0));
    blurred += sampleSplit(screenUv, refractBase, vec2(-r, 0.0));
    blurred += sampleSplit(screenUv, refractBase, vec2(0.0, r));
    blurred += sampleSplit(screenUv, refractBase, vec2(0.0, -r));
    blurred += sampleSplit(screenUv, refractBase, vec2(r * 0.707, r * 0.707));
    blurred += sampleSplit(screenUv, refractBase, vec2(-r * 0.707, r * 0.707));
    blurred += sampleSplit(screenUv, refractBase, vec2(r * 0.707, -r * 0.707));
    blurred += sampleSplit(screenUv, refractBase, vec2(-r * 0.707, -r * 0.707));
    blurred /= 10.0;

    // Color inversion automatically flips light/dark backdrop & HAYICAN wordmark
    vec3 invBg = clamp(vec3(1.0) - blurred, 0.0, 1.0);

    // CD/cassette thin-film rainbow iridescence + crisp specular sheen
    vec3 rainbow =
      0.5 +
      0.5 *
        cos(
          6.28318 *
            (fresnel * 1.35 + N.y * 0.55 + N.x * 0.35 + uTime * 0.08 + vec3(0.0, 0.33, 0.67))
        );

    vec3 keyL = normalize(vec3(-0.55, 0.65, 0.75));
    vec3 keyH = normalize(keyL + V);
    float spec = pow(max(dot(N, keyH), 0.0), 48.0);

    vec3 fillL = normalize(vec3(0.65, -0.3, 0.6));
    vec3 fillH = normalize(fillL + V);
    float spec2 = pow(max(dot(N, fillH), 0.0), 28.0);

    // Mix iridescence so rainbow stays visible on bright inverted white glass too
    float iridAmt = clamp(0.24 * fresnel + 0.14 * spec, 0.0, 0.65);
    vec3 col = mix(invBg, rainbow, iridAmt);
    col += vec3(0.969, 0.980, 0.988) * (spec * 0.22 + spec2 * 0.1);

    // Signature #CBFF00 grazing rim accent
    vec3 lime = vec3(0.796, 1.0, 0.0);
    col = mix(col, lime, clamp(0.32 * pow(fresnel, 3.0), 0.0, 0.6));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function LiquidSculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const resolutionRef = useRef(new THREE.Vector2(1, 1));
  const { scene } = useGLTF(MODEL_PATH, true);
  const fbo = useFBO(512, 512, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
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

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uBackTex: { value: fbo.texture },
          uResolution: { value: new THREE.Vector2(1, 1) },
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uReduced: { value: 0 },
        },
        transparent: false,
        depthWrite: true,
      }),
    [fbo.texture]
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
    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, speed, dt);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, speed, dt);
    group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, speed, dt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, speed, dt);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, speed, dt);

    const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, speed, dt);
    group.scale.setScalar(nextScale);

    // Capture backdrop scene into FBO with the sculpture hidden
    const gl = state.gl;
    const prevTarget = gl.getRenderTarget();
    group.visible = false;
    gl.setRenderTarget(fbo);
    gl.render(state.scene, state.camera);
    gl.setRenderTarget(prevTarget);
    group.visible = true;

    // Match drawingBuffer pixels 1:1 with gl_FragCoord.xy under DPR scaling
    gl.getDrawingBufferSize(resolutionRef.current);
    material.uniforms.uBackTex.value = fbo.texture;
    material.uniforms.uResolution.value.copy(resolutionRef.current);
    material.uniforms.uTime.value = state.clock.elapsedTime;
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

useGLTF.preload(MODEL_PATH, true);
