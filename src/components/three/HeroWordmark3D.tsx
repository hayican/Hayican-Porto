"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getSceneUIState, sceneMotion } from "@/lib/sceneState";

const CANVAS_W = 2048;
const CANVAS_H = 680;
const WORDMARK_Z = -1.35;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function drawWordmark(canvas: HTMLCanvasElement, fontFamily: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = "#102C40";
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
  const introRef = useRef(0);
  const { size, camera, viewport } = useThree();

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
        uBg: { value: new THREE.Color("#F7FAFC") },
        uOpacity: { value: 0 },
      },
      transparent: false,
      depthWrite: false,
    });
  }, [texture]);

  useEffect(() => {
    if (!canvas || !texture) return;

    const renderWithFont = () => {
      const displayVar = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-display")
        .trim();
      const family = displayVar ? `${displayVar}, "Syne", sans-serif` : `"Syne", sans-serif`;
      drawWordmark(canvas, family);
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
  }, [canvas, texture]);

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

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !material) return;

    const dt = Math.min(delta, 0.05);
    const currentUI = getSceneUIState();
    const isReduced = currentUI.reducedMotion;
    if (isReduced) {
      introRef.current = 1;
    } else if (currentUI.isLoaded && introRef.current < 1) {
      introRef.current = Math.min(1, introRef.current + dt / 0.9);
    }
    const intro = 1 - Math.pow(1 - introRef.current, 3);

    const heroP = THREE.MathUtils.clamp(sceneMotion.heroProgress, 0, 1);
    const show =
      size.width >= 768 && currentUI.activeRoute === "home" && heroP < 0.95;

    mesh.visible = show;
    if (!show) return;

    // Counter-parallax opposite to cursor so HAYICAN sits deep behind the 3D H
    const targetX = isReduced ? 0 : -sceneMotion.pointerX * 0.24;
    const parallaxY = isReduced ? 0 : -sceneMotion.pointerY * 0.14;
    const introY = THREE.MathUtils.lerp(-0.18, 0, intro);
    const targetY = planeDims.restY + heroP * 2.6 + introY + parallaxY;

    mesh.position.x = isReduced ? 0 : THREE.MathUtils.damp(mesh.position.x, targetX, 5.2, dt);
    mesh.position.y = isReduced ? targetY : THREE.MathUtils.damp(mesh.position.y, targetY, 6.0, dt);
    mesh.scale.setScalar(THREE.MathUtils.lerp(0.93, 1.0, intro));
    material.uniforms.uOpacity.value = intro * (1 - smoothstep(0.35, 0.85, heroP));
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
