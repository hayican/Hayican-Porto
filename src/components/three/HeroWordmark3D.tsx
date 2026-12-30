"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  getSceneUIState,
  sceneMotion,
  subscribeSceneUI,
} from "@/lib/sceneState";

const CANVAS_W = 2048;
const CANVAS_H = 680;
const WORDMARK_Z = -1.35;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function drawWordmark(
  canvas: HTMLCanvasElement,
  fontFamily: string,
  textColor: string
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Taller monumental display scale spanning upper-center behind the 3D H
  let fontSize = 420;
  const maxWidth = CANVAS_W * 0.95;
  ctx.font = `800 ${fontSize}px ${fontFamily}`;
  const measured = ctx.measureText("HAYICAN").width;
  if (measured > maxWidth) {
    fontSize = Math.floor((fontSize * maxWidth) / measured);
    ctx.font = `800 ${fontSize}px ${fontFamily}`;
  }

  ctx.fillText("HAYICAN", CANVAS_W / 2, CANVAS_H / 2 + 12);
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uBg;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    // Output raw linear so #061119 matches scene.background exactly inside EffectComposer & transmission pass
    vec3 col = mix(uBg, tex.rgb, tex.a * uOpacity);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function HeroWordmark3D() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { size, camera, viewport } = useThree();
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);
  const isLight = ui.theme === "light";

  const canvas = useMemo(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElement("canvas");
    el.width = CANVAS_W;
    el.height = CANVAS_H;
    return el;
  }, []);

  const texture = useMemo(() => {
    if (!canvas) return null;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [canvas]);

  const material = useMemo(() => {
    if (!texture) return null;
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uMap: { value: texture },
        uBg: { value: new THREE.Color("#061119") },
        uOpacity: { value: 1 },
      },
      transparent: false,
      depthWrite: false,
    });
  }, [texture]);

  useEffect(() => {
    if (material) {
      material.uniforms.uBg.value.set(isLight ? "#F7FAFC" : "#061119");
    }
    if (!canvas || !texture) return;

    const textColor = isLight ? "#102C40" : "#F7FAFC";
    const renderWithFont = () => {
      const displayVar = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-display")
        .trim();
      const family = displayVar ? `${displayVar}, "Syne", sans-serif` : `"Syne", sans-serif`;
      drawWordmark(canvas, family, textColor);
      texture.needsUpdate = true;
    };

    renderWithFont();

    let alive = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (alive) renderWithFont();
      });
    }

    return () => {
      alive = false;
    };
  }, [canvas, texture, material, isLight]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useEffect(() => {
    return () => {
      material?.dispose();
    };
  }, [material]);

  // Fit dynamically to ~92% width, upper-center (top to vertical midline) at z = -1.35
  const planeDims = useMemo(() => {
    const vp = viewport.getCurrentViewport(camera, [0, 0, WORDMARK_Z]);
    const w = vp.width * 0.92;
    return { w, h: w * (CANVAS_H / CANVAS_W), restY: vp.height * 0.22 };
  }, [viewport, camera, size.width, size.height]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh || !material) return;

    const currentUI = getSceneUIState();
    const heroP = THREE.MathUtils.clamp(sceneMotion.heroProgress, 0, 1);
    const show =
      size.width >= 768 && currentUI.activeRoute === "home" && heroP < 0.95;

    mesh.visible = show;
    if (!show) return;

    mesh.position.y = planeDims.restY + heroP * 2.6;
    material.uniforms.uOpacity.value = 1 - smoothstep(0.35, 0.85, heroP);
  });

  if (!material) return null;

  return (
    <mesh
      ref={meshRef}
      position={[0, planeDims.restY, WORDMARK_Z]}
      renderOrder={-2}
      material={material}
    >
      <planeGeometry args={[planeDims.w, planeDims.h]} />
    </mesh>
  );
}
