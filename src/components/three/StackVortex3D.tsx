"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { profile } from "@/data/profile";
import { getSceneUIState, sceneMotion } from "@/lib/sceneState";

interface VortexChip {
  label: string;
  badge: string;
  category: string;
  angleOffset: number;
  heightNorm: number; // -1 (bottom) to +1 (top)
  speed: number;
  phase: number;
}

const BADGE_MAP: Record<string, string> = {
  TypeScript: "TS",
  React: "RE",
  "Next.js": "NX",
  "Tailwind CSS": "TW",
  "Three.js": "3D",
  "React Three Fiber": "R3F",
  GSAP: "GS",
  "React Native": "RN",
  Expo: "EX",
  "React Navigation": "NV",
  "Node.js": "ND",
  PostgreSQL: "PG",
  Prisma: "PR",
  REST: "API",
  "Auth.js": "AU",
  Git: "GT",
  Docker: "DK",
  Playwright: "PW",
  Vitest: "VT",
  "CI/CD": "CI",
};

function createChipTexture(label: string, badge: string): THREE.CanvasTexture {
  const width = 320;
  const height = 112;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const r = 24;
    ctx.clearRect(0, 0, width, height);

    // Rounded dark-navy glass pill background
    ctx.beginPath();
    ctx.roundRect(4, 4, width - 8, height - 8, r);
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "rgba(16, 44, 64, 0.92)");
    grad.addColorStop(1, "rgba(6, 17, 25, 0.95)");
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle hairline border + top specular sheen
    ctx.strokeStyle = "rgba(247, 250, 252, 0.24)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Acid-lime icon badge circle/square on the left
    const bx = 20;
    const by = 22;
    const bs = 68;
    ctx.beginPath();
    ctx.roundRect(bx, by, bs, bs, 16);
    ctx.fillStyle = "rgba(203, 255, 0, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "rgba(203, 255, 0, 0.65)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Badge monogram
    ctx.fillStyle = "#CBFF00";
    ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badge, bx + bs / 2, by + bs / 2 + 1);

    // Tech label
    ctx.fillStyle = "#F7FAFC";
    ctx.font = "600 24px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const displayLabel = label.length > 13 ? `${label.slice(0, 12)}…` : label;
    ctx.fillText(displayLabel, bx + bs + 18, height / 2 + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function StackVortex3D() {
  const { size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const materialRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  const chips = useMemo<VortexChip[]>(() => {
    const flat: { label: string; category: string }[] = [];
    for (const group of profile.stack) {
      for (const item of group.items) {
        if (flat.length < 16) {
          flat.push({ label: item, category: group.category });
        }
      }
    }
    const count = flat.length;
    return flat.map((item, idx) => {
      const t = count > 1 ? idx / (count - 1) : 0.5; // 0..1 bottom -> top
      return {
        label: item.label,
        badge: BADGE_MAP[item.label] ?? item.label.slice(0, 2).toUpperCase(),
        category: item.category,
        // Golden-angle-like helix spacing so cards never clump
        angleOffset: idx * 1.38,
        heightNorm: t * 2 - 1, // -1..+1
        speed: 0.42 + (idx % 3) * 0.08,
        phase: idx * 0.7,
      };
    });
  }, []);

  const textures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return chips.map((c) => createChipTexture(c.label, c.badge));
  }, [chips]);

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex.dispose());
    };
  }, [textures]);

  const progressRef = useRef(0);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const ui = getSceneUIState();
    const isDesktop = size.width >= 1024;
    const rawTarget =
      isDesktop && ui.activeRoute === "home" && !ui.reducedMotion
        ? THREE.MathUtils.clamp(sceneMotion.aboutVortex, 0, 1)
        : 0;

    progressRef.current = THREE.MathUtils.damp(
      progressRef.current,
      rawTarget,
      5.5,
      dt
    );

    const v = progressRef.current;
    group.visible = v > 0.015;
    if (!group.visible) return;

    const elapsed = state.clock.elapsedTime;
    const pointerX = sceneMotion.pointerX;
    const pointerY = sceneMotion.pointerY;

    // Gentle vortex axis tilt toward cursor
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      pointerX * 0.2,
      4,
      dt
    );
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      -pointerY * 0.12,
      4,
      dt
    );

    for (let i = 0; i < chips.length; i++) {
      const mesh = meshRefs.current[i];
      const mat = materialRefs.current[i];
      if (!mesh || !mat) continue;

      const chip = chips[i];
      // Staggered emergence from bottom to top of the funnel
      const stagger = (i / chips.length) * 0.38;
      const localP = THREE.MathUtils.clamp((v - stagger) / (1 - stagger), 0, 1);
      const eased = 1 - Math.pow(1 - localP, 3);

      // Tornado / funnel radius widens from bottom (-1) to top (+1)
      const heightRatio = (chip.heightNorm + 1) * 0.5; // 0..1
      const baseRadius = THREE.MathUtils.lerp(1.45, 2.55, heightRatio);
      const radius = baseRadius * THREE.MathUtils.lerp(1.45, 1.0, eased);

      // Continuous swirl + scroll-linked spin
      const theta =
        chip.angleOffset + elapsed * chip.speed + v * Math.PI * 1.35;

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius * 0.78 - 0.35;
      const yBase = chip.heightNorm * 1.28;
      const yFloat = Math.sin(elapsed * 1.2 + chip.phase) * 0.07;
      const y = yBase * eased - (1 - eased) * 0.75 + yFloat;

      mesh.position.set(x, y, z);
      // Slight tangential 6G-style bank toward camera
      mesh.rotation.y = -Math.cos(theta) * 0.32;
      mesh.rotation.z = Math.sin(theta) * 0.08;
      mesh.rotation.x = -chip.heightNorm * 0.08;

      // Depth-aware scale & opacity so back-orbit cards feel further away
      const depthFactor = THREE.MathUtils.clamp((z + 2.8) / 4.2, 0.45, 1.05);
      const scale = eased * THREE.MathUtils.lerp(0.68, 0.92, depthFactor);
      mesh.scale.set(scale, scale, 1);

      mat.opacity = eased * THREE.MathUtils.clamp(depthFactor * 0.95, 0.35, 0.96);
    }
  });

  if (textures.length === 0) return null;

  return (
    <group ref={groupRef} visible={false}>
      {chips.map((chip, idx) => (
        <mesh
          key={chip.label}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
        >
          <planeGeometry args={[1.08, 0.38]} />
          <meshBasicMaterial
            ref={(el) => {
              materialRefs.current[idx] = el;
            }}
            map={textures[idx]}
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
