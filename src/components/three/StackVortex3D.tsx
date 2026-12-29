"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { stackItems } from "@/data/profile";
import { getSceneUIState, sceneMotion, setSceneUIState } from "@/lib/sceneState";

function drawBrandMark(ctx: CanvasRenderingContext2D, id: string) {
  ctx.save();
  ctx.translate(128, 128);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (id) {
    case "docker": {
      const BLUE = "#2496ED";
      ctx.fillStyle = BLUE;
      const boxes: [number, number][] = [
        [-44, -30], [-20, -30], [4, -30],
        [-44, -6], [-20, -6], [4, -6], [28, -6],
        [-20, -54],
      ];
      boxes.forEach(([x, y]) => ctx.fillRect(x, y, 18, 18));
      // Whale silhouette
      ctx.beginPath();
      ctx.moveTo(-66, 18);
      ctx.lineTo(54, 18);
      ctx.quadraticCurveTo(66, 18, 72, 2);
      ctx.quadraticCurveTo(68, 44, 28, 54);
      ctx.quadraticCurveTo(-24, 64, -56, 38);
      ctx.quadraticCurveTo(-68, 30, -66, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#091824";
      ctx.beginPath();
      ctx.arc(34, 32, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "laravel": {
      ctx.strokeStyle = "#FF2D20";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-54, -48);
      ctx.lineTo(-26, -62);
      ctx.lineTo(2, -48);
      ctx.lineTo(2, 14);
      ctx.lineTo(30, 0);
      ctx.lineTo(58, 14);
      ctx.lineTo(58, 42);
      ctx.lineTo(2, 70);
      ctx.lineTo(-54, 42);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-54, -48);
      ctx.lineTo(-26, -34);
      ctx.lineTo(2, -48);
      ctx.moveTo(-26, -34);
      ctx.lineTo(-26, 28);
      ctx.lineTo(30, 0);
      ctx.moveTo(2, 14);
      ctx.lineTo(30, 28);
      ctx.lineTo(58, 14);
      ctx.moveTo(2, 70);
      ctx.lineTo(2, 42);
      ctx.stroke();
      break;
    }

    case "expo": {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(-54, 48);
      ctx.quadraticCurveTo(-10, -48, 0, -56);
      ctx.quadraticCurveTo(10, -48, 54, 48);
      ctx.stroke();
      break;
    }

    case "svelte": {
      ctx.strokeStyle = "#FF3E00";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(32, -46);
      ctx.bezierCurveTo(6, -66, -42, -48, -38, -16);
      ctx.bezierCurveTo(-34, 8, 36, -6, 38, 22);
      ctx.bezierCurveTo(40, 52, -8, 66, -34, 46);
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.bezierCurveTo(12, -16, 18, 12, -10, 24);
      ctx.stroke();
      break;
    }

    case "node": {
      ctx.fillStyle = "#5FA04E";
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const px = Math.cos(a) * 62;
        const py = Math.sin(a) * 62;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#091824";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-22, 24);
      ctx.lineTo(-22, -24);
      ctx.lineTo(22, 24);
      ctx.lineTo(22, -24);
      ctx.stroke();
      break;
    }

    case "typescript": {
      ctx.fillStyle = "#3178C6";
      ctx.beginPath();
      ctx.roundRect(-58, -58, 116, 116, 16);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 58px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("TS", 12, 20);
      break;
    }

    case "javascript": {
      ctx.fillStyle = "#F7DF1E";
      ctx.beginPath();
      ctx.roundRect(-58, -58, 116, 116, 10);
      ctx.fill();

      ctx.fillStyle = "#111827";
      ctx.font = "800 58px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("JS", 12, 20);
      break;
    }

    case "html": {
      ctx.fillStyle = "#E34F26";
      ctx.beginPath();
      ctx.moveTo(-54, -58);
      ctx.lineTo(54, -58);
      ctx.lineTo(44, 44);
      ctx.lineTo(0, 62);
      ctx.lineTo(-44, 44);
      ctx.closePath();
      ctx.fill();

      // Lighter right half
      ctx.fillStyle = "#EF652A";
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(45, -50);
      ctx.lineTo(37, 38);
      ctx.lineTo(0, 52);
      ctx.closePath();
      ctx.fill();

      // Crisp white 5
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(28, -30);
      ctx.lineTo(-26, -30);
      ctx.lineTo(-22, -2);
      ctx.lineTo(24, -2);
      ctx.lineTo(18, 28);
      ctx.lineTo(0, 35);
      ctx.lineTo(-20, 26);
      ctx.stroke();
      break;
    }

    case "php": {
      ctx.fillStyle = "#777BB4";
      ctx.beginPath();
      ctx.ellipse(0, 0, 72, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "italic 800 44px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("php", 0, 3);
      break;
    }

    case "css": {
      ctx.fillStyle = "#1572B6";
      ctx.beginPath();
      ctx.moveTo(-54, -58);
      ctx.lineTo(54, -58);
      ctx.lineTo(44, 44);
      ctx.lineTo(0, 62);
      ctx.lineTo(-44, 44);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#33A9DC";
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(45, -50);
      ctx.lineTo(37, 38);
      ctx.lineTo(0, 52);
      ctx.closePath();
      ctx.fill();

      // Crisp white 3
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-26, -30);
      ctx.lineTo(28, -30);
      ctx.lineTo(24, -2);
      ctx.lineTo(-14, -2);
      ctx.moveTo(24, -2);
      ctx.lineTo(20, 28);
      ctx.lineTo(0, 35);
      ctx.lineTo(-22, 26);
      ctx.stroke();
      break;
    }

    case "rust": {
      const teeth = 14;
      ctx.strokeStyle = "#DEA584";
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = (Math.PI * i) / teeth;
        const r = i % 2 === 0 ? 62 : 50;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 37, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 46px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("R", 0, 3);
      break;
    }

    case "blade": {
      ctx.fillStyle = "#FF2D20";
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.lineTo(44, -6);
      ctx.lineTo(0, 64);
      ctx.lineTo(-44, -6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(0, 48);
      ctx.moveTo(-22, -6);
      ctx.lineTo(22, -6);
      ctx.stroke();
      break;
    }

    case "threejs": {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 6;
      const tri = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.stroke();
      };
      tri(-48, -54, 58, -14, -20, 60);
      tri(-48, -54, 5, -34, -34, 3);
      tri(5, -34, 58, -14, 19, 23);
      tri(-34, 3, 19, 23, -20, 60);
      break;
    }

    case "nextjs": {
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-24, 28);
      ctx.lineTo(-24, -28);
      ctx.lineTo(34, 44);
      ctx.moveTo(24, -28);
      ctx.lineTo(24, 12);
      ctx.stroke();
      break;
    }

    case "tailwind": {
      ctx.strokeStyle = "#06B6D4";
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(-42, -10);
      ctx.bezierCurveTo(-30, -40, -2, -40, 10, -16);
      ctx.bezierCurveTo(22, 8, 48, 6, 56, -20);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-56, 22);
      ctx.bezierCurveTo(-44, -8, -16, -8, -4, 16);
      ctx.bezierCurveTo(8, 40, 34, 38, 42, 12);
      ctx.stroke();
      break;
    }

    case "mysql": {
      // Blue leaping dolphin silhouette
      ctx.strokeStyle = "#4479A1";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-52, 34);
      ctx.bezierCurveTo(-44, -48, 28, -56, 50, -10);
      ctx.bezierCurveTo(58, 8, 42, 24, 24, 20);
      ctx.bezierCurveTo(8, 16, 4, -8, -14, -4);
      ctx.bezierCurveTo(-28, 0, -30, 28, -52, 34);
      ctx.stroke();

      // Orange eye & database base arc
      ctx.fillStyle = "#F29111";
      ctx.beginPath();
      ctx.arc(28, -14, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#F29111";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-46, 50);
      ctx.quadraticCurveTo(0, 64, 48, 50);
      ctx.stroke();
      break;
    }

    default: {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function createLogoTileTexture(id: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Crisp dark-glass rounded tile (#091824 / 85%)
    const pad = 10;
    const radius = 38;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, radius);
    ctx.fillStyle = "rgba(9, 24, 36, 0.85)";
    ctx.fill();

    // Subtle neutral hairline border
    ctx.strokeStyle = "rgba(247, 250, 252, 0.18)";
    ctx.lineWidth = 3;
    ctx.stroke();

    drawBrandMark(ctx, id);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const MIN_RADIUS = 1.35;
const MAX_RADIUS = 2.1;
const MIN_Y = -1.15;
const MAX_Y = 1.15;
const GOLDEN_ANGLE = 2.39996323; // ~137.5 deg for zero clumping along funnel height
const TILE_SIZE = 0.52;

export function StackVortex3D() {
  const { size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const itemGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const tileMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const borderMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  const progressRef = useRef(0);
  const idleAngleRef = useRef(0);
  const speedMultRef = useRef(1);
  const hoveredIndexRef = useRef<number | null>(null);
  const hoverScalesRef = useRef<number[]>(stackItems.map(() => 1));

  // Helical funnel slots: bottom (r=1.35, y=-1.15) -> top (r=2.10, y=+1.15)
  const slots = useMemo(() => {
    const count = stackItems.length;
    return stackItems.map((item, idx) => {
      const t = count > 1 ? idx / (count - 1) : 0.5;
      return {
        id: item.id,
        t,
        heightNorm: t * 2 - 1,
        baseAngle: idx * GOLDEN_ANGLE,
        radius: THREE.MathUtils.lerp(MIN_RADIUS, MAX_RADIUS, t),
        baseY: THREE.MathUtils.lerp(MIN_Y, MAX_Y, t),
        phase: idx * 0.65,
      };
    });
  }, []);

  const textures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return stackItems.map((item) => createLogoTileTexture(item.id));
  }, []);

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex.dispose());
      hoveredIndexRef.current = null;
      document.body.style.cursor = "auto";
      if (getSceneUIState().hoveredStackId !== null) {
        setSceneUIState({ hoveredStackId: null });
      }
    };
  }, [textures]);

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

    progressRef.current = THREE.MathUtils.damp(progressRef.current, rawTarget, 5.5, dt);
    const v = progressRef.current;
    group.visible = v > 0.015;

    if (!group.visible) {
      if (hoveredIndexRef.current !== null || ui.hoveredStackId !== null) {
        hoveredIndexRef.current = null;
        document.body.style.cursor = "auto";
        setSceneUIState({ hoveredStackId: null });
      }
      return;
    }

    // Complete stop on hover (1.0 -> 0.0), smooth resume on mouse leave
    const targetSpeedMult = hoveredIndexRef.current !== null ? 0.0 : 1.0;
    speedMultRef.current = THREE.MathUtils.damp(speedMultRef.current, targetSpeedMult, 7.5, dt);
    idleAngleRef.current += dt * 0.18 * speedMultRef.current;

    // Subtle funnel tilt toward pointer
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, sceneMotion.pointerX * 0.12, 4, dt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, -sceneMotion.pointerY * 0.08, 4, dt);

    const scrollAngle = v * Math.PI * 0.75;
    const eased = 1 - Math.pow(1 - v, 3);
    const elapsed = state.clock.elapsedTime;

    for (let i = 0; i < slots.length; i++) {
      const itemGroup = itemGroupRefs.current[i];
      const tileMat = tileMatRefs.current[i];
      const borderMat = borderMatRefs.current[i];
      if (!itemGroup || !tileMat || !borderMat) continue;

      const slot = slots[i];
      const isHovered = hoveredIndexRef.current === i;
      const theta = slot.baseAngle + idleAngleRef.current + scrollAngle;

      // Radius grows inward->outward up to slot.radius (strictly <= 2.10)
      const r = slot.radius * THREE.MathUtils.lerp(0.75, 1.0, eased);
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const floatY = Math.sin(elapsed * 0.9 + slot.phase) * 0.03 * speedMultRef.current;
      const y = slot.baseY * eased + floatY;

      itemGroup.position.set(x, y, z);

      // Natural outward 3D orientation along radial normal (never billboard toward camera)
      itemGroup.rotation.y = Math.atan2(x, z);
      itemGroup.rotation.x = -slot.heightNorm * 0.08;
      itemGroup.rotation.z = 0.04;

      const depthFactor = THREE.MathUtils.clamp((z + MAX_RADIUS) / (MAX_RADIUS * 2), 0.45, 1.0);
      const targetHoverScale = isHovered ? 1.12 : 1.0;
      hoverScalesRef.current[i] = THREE.MathUtils.damp(
        hoverScalesRef.current[i],
        targetHoverScale,
        8.5,
        dt
      );

      const finalScale = eased * THREE.MathUtils.lerp(0.84, 1.0, depthFactor) * hoverScalesRef.current[i];
      itemGroup.scale.set(finalScale, finalScale, 1);

      tileMat.opacity = eased * (isHovered ? 1.0 : THREE.MathUtils.clamp(0.45 + depthFactor * 0.55, 0.45, 0.98));
      borderMat.opacity = THREE.MathUtils.damp(borderMat.opacity, isHovered ? 0.48 : 0.0, 9.0, dt);
    }
  });

  if (textures.length === 0) return null;

  return (
    <group ref={groupRef} visible={false}>
      {slots.map((slot, idx) => (
        <group
          key={slot.id}
          ref={(el) => {
            itemGroupRefs.current[idx] = el;
          }}
        >
          {/* Subtle bright-glass hover border (neutral #F7FAFC, no neon lime) */}
          <mesh position={[0, 0, -0.008]}>
            <planeGeometry args={[TILE_SIZE + 0.04, TILE_SIZE + 0.04]} />
            <meshBasicMaterial
              ref={(el) => {
                borderMatRefs.current[idx] = el;
              }}
              color="#F7FAFC"
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Authentic original-color brand logo tile */}
          <mesh
            onPointerOver={(e) => {
              e.stopPropagation();
              hoveredIndexRef.current = idx;
              document.body.style.cursor = "pointer";
              setSceneUIState({ hoveredStackId: slot.id });
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              if (hoveredIndexRef.current === idx) {
                hoveredIndexRef.current = null;
                document.body.style.cursor = "auto";
                setSceneUIState({ hoveredStackId: null });
              }
            }}
          >
            <planeGeometry args={[TILE_SIZE, TILE_SIZE]} />
            <meshBasicMaterial
              ref={(el) => {
                tileMatRefs.current[idx] = el;
              }}
              map={textures[idx]}
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
