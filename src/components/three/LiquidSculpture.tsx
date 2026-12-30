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
  uniform float uIsLight;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;

  void main() {
    vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec3 N = normalize(vViewNormal);
    vec3 V = normalize(vViewPos);

    // Clean 9-tap frosted blur on single refracted UV (zero RGB split / rainbow)
    vec2 refractUv = screenUv + N.xy * 0.024;
    float r = 0.012;
    vec3 blurred = texture2D(uBackTex, clamp(refractUv, vec2(0.002), vec2(0.998))).rgb * 2.0;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(r, 0.0), vec2(0.002), vec2(0.998))).rgb;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(-r, 0.0), vec2(0.002), vec2(0.998))).rgb;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(0.0, r), vec2(0.002), vec2(0.998))).rgb;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(0.0, -r), vec2(0.002), vec2(0.998))).rgb;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(r * 0.707, r * 0.707), vec2(0.002), vec2(0.998))).rgb;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(-r * 0.707, r * 0.707), vec2(0.002), vec2(0.998))).rgb;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(r * 0.707, -r * 0.707), vec2(0.002), vec2(0.998))).rgb;
    blurred += texture2D(uBackTex, clamp(refractUv + vec2(-r * 0.707, -r * 0.707), vec2(0.002), vec2(0.998))).rgb;
    blurred /= 10.0;

    float invLuma = clamp(1.0 - dot(blurred, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0);

    // 3D directional lighting for sculpted volume
    vec3 L = normalize(vec3(0.45, 0.75, 0.6));
    float diffuse = 0.55 + 0.45 * max(dot(N, L), 0.0);
    float spec = pow(max(dot(reflect(-L, N), V), 0.0), 32.0) * 0.22;

    // Dark mode: cool frosted-slate pearl body (< 0.88 bloom) + deep charcoal inverted text
    vec3 darkCol = mix(vec3(0.018, 0.028, 0.040), vec3(0.46, 0.52, 0.57), invLuma) * diffuse;
    darkCol = min(darkCol + vec3(0.969, 0.980, 0.988) * spec, vec3(0.84));

    // Light mode: sculpted obsidian-navy body + soft glowing white inverted text
    vec3 lightBase = mix(vec3(0.014, 0.036, 0.062), vec3(0.82, 0.87, 0.90), invLuma);
    float lightShade = mix(diffuse, 0.85 + 0.15 * diffuse, smoothstep(0.25, 0.75, invLuma));
    vec3 lightCol = lightBase * lightShade + vec3(0.969, 0.980, 0.988) * spec;

    vec3 col = mix(darkCol, lightCol, uIsLight);

    // Mode-specific neon rim: #0F85FF navy-blue (dark) / #CBFF00 yellow-lime (light)
    float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.5);
    vec3 rimCol = mix(vec3(0.06, 0.52, 1.0), vec3(0.796, 1.0, 0.0), uIsLight);
    float rimAmt = clamp(rim * mix(0.85, 0.88, uIsLight), 0.0, 0.92);
    col = mix(col, rimCol, rimAmt);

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
          uIsLight: { value: 0 },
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
