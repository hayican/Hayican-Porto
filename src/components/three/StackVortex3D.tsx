"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { stackItems } from "@/data/profile";
import { getSceneUIState, sceneMotion, setSceneUIState } from "@/lib/sceneState";

const FG = "#F7FAFC";
const LIME = "#CBFF00";

function drawBrandMark(ctx: CanvasRenderingContext2D, id: string) {
  ctx.save();
  ctx.translate(128, 128);
  ctx.strokeStyle = FG;
  ctx.fillStyle = FG;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (id) {
    case "docker": {
      // Container grid
      const boxes: [number, number][] = [
        [-42, -32], [-18, -32], [6, -32],
        [-42, -8], [-18, -8], [6, -8], [30, -8],
        [-18, -56],
      ];
      boxes.forEach(([x, y], i) => {
        ctx.fillStyle = i === 7 ? LIME : FG;
        ctx.fillRect(x, y, 18, 18);
      });
      // Whale hull
      ctx.fillStyle = FG;
      ctx.beginPath();
      ctx.moveTo(-64, 16);
      ctx.lineTo(54, 16);
      ctx.quadraticCurveTo(66, 16, 72, 2);
      ctx.quadraticCurveTo(68, 42, 28, 52);
      ctx.quadraticCurveTo(-24, 62, -56, 36);
      ctx.quadraticCurveTo(-66, 28, -64, 16);
      ctx.closePath();
      ctx.fill();
      // Eye
      ctx.fillStyle = "#0A1C29";
      ctx.beginPath();
      ctx.arc(34, 30, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "laravel": {
      // Isometric Laravel ribbon cube geometry
      ctx.lineWidth = 7;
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

      ctx.strokeStyle = LIME;
      ctx.beginPath();
      ctx.moveTo(-54, -48);
      ctx.lineTo(-26, -34);
      ctx.lineTo(2, -48);
      ctx.moveTo(-26, -34);
      ctx.lineTo(-26, 28);
      ctx.lineTo(30, 0);
      ctx.stroke();
      break;
    }

    case "expo": {
      // Bold architectural Expo chevron
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-54, 48);
      ctx.quadraticCurveTo(-10, -48, 0, -56);
      ctx.quadraticCurveTo(10, -48, 54, 48);
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-26, 42);
      ctx.quadraticCurveTo(0, -10, 26, 42);
      ctx.stroke();
      break;
    }

    case "svelte": {
      // Interlocking Svelte S-ribbon
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(32, -46);
      ctx.bezierCurveTo(6, -66, -42, -48, -38, -16);
      ctx.bezierCurveTo(-34, 8, 36, -6, 38, 22);
      ctx.bezierCurveTo(40, 52, -8, 66, -34, 46);
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.bezierCurveTo(12, -16, 18, 12, -10, 24);
      ctx.stroke();
      break;
    }

    case "node": {
      // Node.js hexagon prism
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const px = Math.cos(a) * 60;
        const py = Math.sin(a) * 60;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-22, 24);
      ctx.lineTo(-22, -24);
      ctx.lineTo(22, 24);
      ctx.lineTo(22, -24);
      ctx.stroke();
      break;
    }

    case "typescript": {
      // TypeScript rounded square badge mark
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(-54, -54, 108, 108, 16);
      ctx.stroke();

      ctx.fillStyle = LIME;
      ctx.fillRect(-38, -38, 76, 8);

      ctx.fillStyle = FG;
      ctx.font = "800 54px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("TS", 4, 16);
      break;
    }

    case "javascript": {
      // JavaScript square badge mark
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(-54, -54, 108, 108, 10);
      ctx.stroke();

      ctx.fillStyle = LIME;
      ctx.beginPath();
      ctx.arc(-34, -34, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = FG;
      ctx.font = "800 54px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("JS", 6, 16);
      break;
    }

    case "html": {
      // HTML5 shield pentagon + inner 5 chevron
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-52, -56);
      ctx.lineTo(52, -56);
      ctx.lineTo(42, 42);
      ctx.lineTo(0, 60);
      ctx.lineTo(-42, 42);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 8;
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
      // Classic PHP oval emblem
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 66, 40, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 30, 0, -0.4, Math.PI + 0.4);
      ctx.stroke();

      ctx.fillStyle = FG;
      ctx.font = "italic 800 42px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("php", 0, 2);
      break;
    }

    case "css": {
      // CSS3 shield pentagon + inner 3 bands
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-52, -56);
      ctx.lineTo(52, -56);
      ctx.lineTo(42, 42);
      ctx.lineTo(0, 60);
      ctx.lineTo(-42, 42);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 8;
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
      // Rust gear cog + R core
      const teeth = 12;
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = (Math.PI * i) / teeth;
        const r = i % 2 === 0 ? 60 : 48;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = FG;
      ctx.font = "900 42px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("R", 0, 3);
      break;
    }

    case "blade": {
      // Architectural twin diamond blades
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.lineTo(44, 0);
      ctx.lineTo(0, 60);
      ctx.lineTo(-44, 0);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.lineTo(0, 60);
      ctx.moveTo(-22, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
      break;
    }

    case "threejs": {
      // Iconic Three.js nested wireframe triangles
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

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 5;
      tri(5, -34, 19, 23, -34, 3);
      break;
    }

    case "nextjs": {
      // Next.js circular emblem with diagonal slash N
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-22, 28);
      ctx.lineTo(-22, -26);
      ctx.lineTo(34, 42);
      ctx.stroke();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(22, -26);
      ctx.lineTo(22, 10);
      ctx.stroke();
      break;
    }

    case "tailwind": {
      // Twin Tailwind wind waves
      ctx.lineWidth = 10;
      ctx.strokeStyle = LIME;
      ctx.beginPath();
      ctx.moveTo(-42, -8);
      ctx.bezierCurveTo(-30, -38, -2, -38, 10, -14);
      ctx.bezierCurveTo(22, 10, 48, 8, 56, -18);
      ctx.stroke();

      ctx.strokeStyle = FG;
      ctx.beginPath();
      ctx.moveTo(-56, 22);
      ctx.bezierCurveTo(-44, -8, -16, -8, -4, 16);
      ctx.bezierCurveTo(8, 40, 34, 38, 42, 12);
      ctx.stroke();
      break;
    }

    case "mysql": {
      // Stylized MySQL leaping dolphin arc + database rim
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-50, 34);
      ctx.bezierCurveTo(-42, -46, 26, -54, 48, -10);
      ctx.bezierCurveTo(56, 6, 42, 24, 24, 20);
      ctx.bezierCurveTo(8, 16, 4, -8, -14, -4);
      ctx.bezierCurveTo(-28, 0, -28, 28, -50, 34);
      ctx.stroke();

      ctx.fillStyle = LIME;
      ctx.beginPath();
      ctx.arc(28, -14, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = LIME;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-44, 50);
      ctx.quadraticCurveTo(0, 62, 46, 50);
      ctx.stroke();
      break;
    }

    default: {
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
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

    // Dark-navy glass rounded square tile (#0A1C29 -> #102C40)
    const pad = 10;
    const radius = 36;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, radius);
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "rgba(16, 44, 64, 0.94)");
    grad.addColorStop(1, "rgba(10, 28, 41, 0.96)");
    ctx.fillStyle = grad;
    ctx.fill();

    // Clean hairline border
    ctx.strokeStyle = "rgba(247, 250, 252, 0.24)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Subtle inner top specular rim
    ctx.strokeStyle = "rgba(247, 250, 252, 0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad + 6, pad + 6, size - (pad + 6) * 2, size - (pad + 6) * 2, radius - 5);
    ctx.stroke();

    drawBrandMark(ctx, id);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const ORBIT_RADIUS = 2.05;
const TIER_Y = 0.58;
const TILE_SIZE = 0.54;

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

  // Structured 2-tier orbital slots: 8 upper (0..7) + 8 lower offset by 22.5 deg (8..15)
  const slots = useMemo(
    () =>
      stackItems.map((item, idx) => {
        const isUpper = idx < 8;
        const slotIdx = idx % 8;
        const baseAngle = slotIdx * (Math.PI / 4) + (isUpper ? 0 : Math.PI / 8);
        return {
          id: item.id,
          baseAngle,
          tierY: isUpper ? TIER_Y : -TIER_Y,
          phase: idx * 0.55,
        };
      }),
    []
  );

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

    // Smoothly slow down idle orbit when any logo is hovered
    const targetSpeedMult = hoveredIndexRef.current !== null ? 0.12 : 1.0;
    speedMultRef.current = THREE.MathUtils.damp(speedMultRef.current, targetSpeedMult, 6.0, dt);
    idleAngleRef.current += dt * 0.26 * speedMultRef.current;

    // Subtle pointer tilt of orbital frame
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, sceneMotion.pointerX * 0.14, 4, dt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, -sceneMotion.pointerY * 0.09, 4, dt);

    const scrollAngle = v * Math.PI * 1.1;
    const eased = 1 - Math.pow(1 - v, 3);
    const radius = ORBIT_RADIUS * THREE.MathUtils.lerp(1.32, 1.0, eased);
    const elapsed = state.clock.elapsedTime;

    for (let i = 0; i < slots.length; i++) {
      const itemGroup = itemGroupRefs.current[i];
      const tileMat = tileMatRefs.current[i];
      const borderMat = borderMatRefs.current[i];
      if (!itemGroup || !tileMat || !borderMat) continue;

      const slot = slots[i];
      const isHovered = hoveredIndexRef.current === i;
      const theta = slot.baseAngle + idleAngleRef.current + scrollAngle;

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius * 0.82 - 0.25;
      const floatY = Math.sin(elapsed * 1.1 + slot.phase) * 0.035;
      const hoverLift = isHovered ? 0.08 : 0;
      const y = slot.tierY * eased + floatY + hoverLift;

      itemGroup.position.set(x, y, z);
      // Keep logos facing mostly toward camera with slight sculptural bank
      itemGroup.rotation.y = -Math.cos(theta) * 0.22;
      itemGroup.rotation.x = -slot.tierY * 0.08;

      const depthFactor = THREE.MathUtils.clamp((z + 2.4) / 3.8, 0.55, 1.05);
      const targetHoverScale = isHovered ? 1.18 : 1.0;
      hoverScalesRef.current[i] = THREE.MathUtils.damp(
        hoverScalesRef.current[i],
        targetHoverScale,
        8.0,
        dt
      );

      const finalScale = eased * THREE.MathUtils.lerp(0.82, 1.0, depthFactor) * hoverScalesRef.current[i];
      itemGroup.scale.set(finalScale, finalScale, 1);

      tileMat.opacity = eased * (isHovered ? 1.0 : THREE.MathUtils.clamp(depthFactor * 0.94, 0.48, 0.96));
      borderMat.opacity = THREE.MathUtils.damp(borderMat.opacity, isHovered ? 0.95 : 0.0, 9.0, dt);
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
          {/* #CBFF00 hover highlight border */}
          <mesh position={[0, 0, -0.008]}>
            <planeGeometry args={[TILE_SIZE + 0.05, TILE_SIZE + 0.05]} />
            <meshBasicMaterial
              ref={(el) => {
                borderMatRefs.current[idx] = el;
              }}
              color="#CBFF00"
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Logo-only dark-navy glass tile */}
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
