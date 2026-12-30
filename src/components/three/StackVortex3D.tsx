"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { stackItems } from "@/data/profile";
import {
  getSceneUIState,
  sceneMotion,
  setSceneUIState,
  subscribeSceneUI,
} from "@/lib/sceneState";

function drawBrandMark(ctx: CanvasRenderingContext2D, id: string, isLight: boolean) {
  const holeColor = isLight ? "#FFFFFF" : "#091824";
  const monoColor = isLight ? "#102C40" : "#FFFFFF";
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
      ctx.fillStyle = holeColor;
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
      // Official Expo thick rounded inverted-V chevron (viewBox 0 0 24 24)
      const s = 132 / 24.6;
      ctx.scale(s, s);
      ctx.translate(-12, -11.55);
      const expoPath = new Path2D(
        "M0 20.43c.24.46.79 1.07 1.38 1.24.6.17 1.72-.16 2.13-.77.41-.61 7.64-11.98 8.05-12.56.41-.58.78-.61 1.19 0 .41.61 7.64 11.95 8.05 12.56.41.61 1.53.94 2.13.77.59-.17 1.14-.78 1.38-1.24.25-.46.19-1.25-.05-1.74-.24-.49-8.89-15.48-9.37-16.19-.48-.71-1.15-1.08-1.89-1.08h-2c-.74 0-1.41.37-1.89 1.08-.48.71-9.13 15.7-9.37 16.19-.24.49-.3 1.28-.05 1.74z"
      );
      ctx.fillStyle = monoColor;
      ctx.fill(expoPath);
      break;
    }

    case "svelte": {
      // Official Svelte viewBox 0 0 98.1 118 scaled and centered
      const s = 132 / 118;
      ctx.scale(s, s);
      ctx.translate(-98.1 / 2, -118 / 2);

      const outer = new Path2D(
        "M91.8 15.6C80.9-.1 59.2-4.7 43.6 5.2L16.1 22.8C8.6 27.5 3.4 35.2 1.9 43.9c-1.3 7.3-.2 14.8 3.3 21.3-2.4 3.6-4 7.6-4.7 11.8-1.6 8.9.5 18.1 5.7 25.4 11 15.7 32.6 20.3 48.2 10.4l27.5-17.5c7.5-4.7 12.7-12.4 14.2-21.1 1.3-7.3.2-14.8-3.3-21.3 2.4-3.6 4-7.6 4.7-11.8 1.7-9-.4-18.2-5.7-25.5"
      );
      const inner = new Path2D(
        "M40.9 103.9c-8.9 2.3-18.2-1.2-23.4-8.7-3.2-4.4-4.4-9.9-3.5-15.3.2-.9.4-1.7.6-2.6l.5-1.6 1.4 1c3.3 2.4 6.9 4.2 10.8 5.4l1 .3-.1 1c-.1 1.4.3 2.9 1.1 4.1 1.6 2.3 4.4 3.4 7.1 2.7.6-.2 1.2-.4 1.7-.7L65.5 72c1.4-.9 2.3-2.2 2.6-3.8.3-1.6-.1-3.3-1-4.6-1.6-2.3-4.4-3.3-7.1-2.6-.6.2-1.2.4-1.7.7l-10.5 6.7c-1.7 1.1-3.6 1.9-5.6 2.4-8.9 2.3-18.2-1.2-23.4-8.7-3.1-4.4-4.4-9.9-3.4-15.3.9-5.2 4.1-9.9 8.6-12.7l27.5-17.5c1.7-1.1 3.6-1.9 5.6-2.5 8.9-2.3 18.2 1.2 23.4 8.7 3.2 4.4 4.4 9.9 3.5 15.3-.2.9-.4 1.7-.7 2.6l-.5 1.6-1.4-1c-3.3-2.4-6.9-4.2-10.8-5.4l-1-.3.1-1c.1-1.4-.3-2.9-1.1-4.1-1.6-2.3-4.4-3.3-7.1-2.6-.6.2-1.2.4-1.7.7L32.4 46.1c-1.4.9-2.3 2.2-2.6 3.8s.1 3.3 1 4.6c1.6 2.3 4.4 3.3 7.1 2.6.6-.2 1.2-.4 1.7-.7l10.5-6.7c1.7-1.1 3.6-1.9 5.6-2.5 8.9-2.3 18.2 1.2 23.4 8.7 3.2 4.4 4.4 9.9 3.5 15.3-.9 5.2-4.1 9.9-8.6 12.7l-27.5 17.5c-1.7 1.1-3.6 1.9-5.6 2.5"
      );

      ctx.fillStyle = "#FF3E00";
      ctx.fill(outer);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill(inner);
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

      ctx.strokeStyle = holeColor;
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
      ctx.strokeStyle = isLight ? "rgba(16, 44, 64, 0.18)" : "rgba(255, 255, 255, 0.45)";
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
      const RUST = "#F74C00";
      ctx.fillStyle = RUST;

      // 32-tooth outer circular gear + inner cavity with 5 mounting tabs + 5 cutout holes
      ctx.beginPath();
      const teeth = 32;
      const outerR = 66;
      const rootR = 59;
      const step = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i++) {
        const a = i * step - Math.PI / 2;
        const pts: [number, number][] = [
          [a, rootR],
          [a + step * 0.18, outerR],
          [a + step * 0.52, outerR],
          [a + step * 0.7, rootR],
        ];
        pts.forEach(([ang, r], j) => {
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          if (i === 0 && j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
      }
      ctx.closePath();

      // Inner gear wall curving inward into 5 triangular tabs spaced at 72 deg
      const innerR = 50.5;
      const tabCtrlR = 28; // quadratic midpoint hits ~38.4px
      const tabHalf = 0.28;
      const tabCount = 5;
      const tabStep = (Math.PI * 2) / tabCount;
      for (let i = 0; i < tabCount; i++) {
        const center = i * tabStep - Math.PI / 2;
        const nextCenter = (i + 1) * tabStep - Math.PI / 2;
        const startA = center - tabHalf;
        const endA = center + tabHalf;
        const nextStartA = nextCenter - tabHalf;

        const sx = Math.cos(startA) * innerR;
        const sy = Math.sin(startA) * innerR;
        if (i === 0) ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(
          Math.cos(center) * tabCtrlR,
          Math.sin(center) * tabCtrlR,
          Math.cos(endA) * innerR,
          Math.sin(endA) * innerR
        );
        ctx.arc(0, 0, innerR, endA, nextStartA);
      }
      ctx.closePath();

      // 5 circular mounting holes centered inside each tab
      const holeDist = 46.2;
      const holeR = 3.8;
      for (let i = 0; i < tabCount; i++) {
        const center = i * tabStep - Math.PI / 2;
        const hx = Math.cos(center) * holeDist;
        const hy = Math.sin(center) * holeDist;
        ctx.moveTo(hx + holeR, hy);
        ctx.arc(hx, hy, holeR, 0, Math.PI * 2);
      }
      ctx.fill("evenodd");

      // Heavy industrial slab-serif capital 'R' with D-bowl cutout and upward-hooked leg
      ctx.save();
      ctx.translate(-2, 0);
      ctx.beginPath();
      ctx.moveTo(-31, -25);
      ctx.lineTo(8, -25);
      ctx.bezierCurveTo(24, -25, 31, -17, 31, -7);
      ctx.bezierCurveTo(31, 0, 26, 4, 19, 6);
      ctx.bezierCurveTo(24, 8, 25, 15, 29, 15);
      ctx.quadraticCurveTo(31, 15, 31, 11);
      ctx.lineTo(37, 11);
      ctx.lineTo(37, 17);
      ctx.bezierCurveTo(37, 24, 32, 26, 24, 26);
      ctx.lineTo(14, 26);
      ctx.bezierCurveTo(7, 26, 5, 16, 1, 7);
      ctx.lineTo(-6, 7);
      ctx.lineTo(-6, 15);
      ctx.lineTo(2, 15);
      ctx.lineTo(2, 26);
      ctx.lineTo(-31, 26);
      ctx.lineTo(-31, 15);
      ctx.lineTo(-22, 15);
      ctx.lineTo(-22, -14);
      ctx.lineTo(-31, -14);
      ctx.closePath();

      // D-bowl inner cutout
      ctx.moveTo(-6, -15);
      ctx.lineTo(7, -15);
      ctx.bezierCurveTo(14, -15, 16, -12, 16, -9);
      ctx.bezierCurveTo(16, -6, 14, -3, 7, -3);
      ctx.lineTo(-6, -3);
      ctx.closePath();
      ctx.fill("evenodd");
      ctx.restore();
      break;
    }

    case "threejs": {
      // Official Three.js equilateral triangle (-15 deg tilt) subdivided 4x4 (16 tris)
      ctx.save();
      ctx.translate(-6, -6);
      ctx.strokeStyle = monoColor;
      ctx.lineWidth = 7;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      const R = 76;
      const pt = (deg: number): [number, number] => [
        Math.cos((deg * Math.PI) / 180) * R,
        Math.sin((deg * Math.PI) / 180) * R,
      ];
      const A = pt(-135);
      const B = pt(-15);
      const C = pt(105);
      const mix = (p: [number, number], q: [number, number], t: number): [number, number] => [
        p[0] + (q[0] - p[0]) * t,
        p[1] + (q[1] - p[1]) * t,
      ];
      const seg = (p: [number, number], q: [number, number]) => {
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(q[0], q[1]);
      };

      ctx.beginPath();
      seg(A, B);
      seg(B, C);
      seg(C, A);
      for (let i = 1; i < 4; i++) {
        const t = i / 4;
        seg(mix(A, B, t), mix(A, C, t));
        seg(mix(B, A, t), mix(B, C, t));
        seg(mix(C, A, t), mix(C, B, t));
      }
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "nextjs": {
      if (isLight) {
        ctx.strokeStyle = "#102C40";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 58, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(-24, 28);
        ctx.lineTo(-24, -28);
        ctx.lineTo(34, 44);
        ctx.moveTo(24, -28);
        ctx.lineTo(24, 12);
        ctx.stroke();
      } else {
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
      }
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
      // Deep ocean-blue (#00618A) rounded vertical hexagon badge
      const MYSQL_BLUE = "#00618A";
      const hexR = 67;
      const verts: [number, number][] = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        verts.push([Math.cos(a) * hexR, Math.sin(a) * hexR]);
      }

      ctx.fillStyle = MYSQL_BLUE;
      ctx.beginPath();
      const firstMidX = (verts[5][0] + verts[0][0]) / 2;
      const firstMidY = (verts[5][1] + verts[0][1]) / 2;
      ctx.moveTo(firstMidX, firstMidY);
      for (let i = 0; i < 6; i++) {
        const curr = verts[i];
        const next = verts[(i + 1) % 6];
        ctx.arcTo(curr[0], curr[1], next[0], next[1], 11);
      }
      ctx.closePath();
      ctx.fill();

      // Solid white leaping dolphin silhouette facing upper-left
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      // Snout tip -> forehead -> curved back
      ctx.moveTo(-39, -6);
      ctx.quadraticCurveTo(-33, -13, -24, -15);
      ctx.bezierCurveTo(-19, -29, -4, -34, 8, -28);
      // Dorsal fin sweeping back-right
      ctx.quadraticCurveTo(16, -34, 21, -37);
      ctx.quadraticCurveTo(21, -28, 17, -21);
      // Tail peduncle down to forked flukes
      ctx.bezierCurveTo(29, -12, 31, 4, 29, 17);
      // Upper tail fluke
      ctx.quadraticCurveTo(38, 18, 41, 25);
      ctx.quadraticCurveTo(32, 24, 26, 22);
      // Lower tail fluke
      ctx.quadraticCurveTo(23, 30, 15, 33);
      ctx.quadraticCurveTo(18, 23, 21, 16);
      // Inner belly arching forward
      ctx.bezierCurveTo(21, 4, 15, -6, 2, -6);
      // Pectoral fin pointing down-left
      ctx.quadraticCurveTo(-3, 8, -12, 16);
      ctx.quadraticCurveTo(-10, 4, -7, -3);
      // Throat back to snout underside
      ctx.bezierCurveTo(-16, -4, -23, -1, -28, 1);
      ctx.quadraticCurveTo(-34, 2, -39, -6);
      ctx.closePath();
      ctx.fill();

      // Tiny ocean-blue eye dot
      ctx.fillStyle = MYSQL_BLUE;
      ctx.beginPath();
      ctx.arc(-19, -12, 2.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default: {
      ctx.strokeStyle = monoColor;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function createLogoTileTexture(id: string, isLight: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Crisp rounded glass tile adapted to theme
    const pad = 10;
    const radius = 38;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, radius);
    ctx.fillStyle = isLight ? "rgba(255, 255, 255, 0.92)" : "rgba(9, 24, 36, 0.88)";
    ctx.fill();

    // Subtle hairline border
    ctx.strokeStyle = isLight ? "rgba(16, 44, 64, 0.18)" : "rgba(247, 250, 252, 0.18)";
    ctx.lineWidth = 3;
    ctx.stroke();

    drawBrandMark(ctx, id, isLight);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const MIN_RADIUS = 1.55;
const MAX_RADIUS = 1.55;
const MIN_Y = -1.15;
const MAX_Y = 1.15;
const GOLDEN_ANGLE = 2.39996323; // ~137.5 deg for zero clumping along funnel height
const TILE_SIZE = 0.52;
const PARTICLES_PER_TILE = 24;

const BURN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BURN_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uBurn;
  uniform float uSeed;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.01) discard;

    if (uBurn <= 0.001) {
      gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
      return;
    }

    // Blocky 28x28 pixel cells biased slightly from outer edges inward
    vec2 cell = floor(vUv * 28.0);
    float rand = hash21(cell + uSeed * 17.3);
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float n = clamp(rand * 0.68 + edgeDist * 0.64, 0.0, 1.0);

    float t = uBurn * 1.25;
    if (n < t - 0.14) discard;

    vec3 col = tex.rgb;
    vec3 ash = vec3(0.043, 0.051, 0.063); // #0B0D10 charred carbon
    if (n < t - 0.05) {
      float c = smoothstep(t - 0.14, t - 0.05, n);
      col = mix(ash, tex.rgb * 0.35, c);
    } else if (n < t + 0.04) {
      float e = clamp((n - (t - 0.05)) / 0.09, 0.0, 1.0);
      vec3 hot = mix(vec3(1.0, 0.333, 0.0), vec3(1.0, 0.682, 0.0), smoothstep(0.0, 0.55, e));
      hot = mix(hot, vec3(0.796, 1.0, 0.0), smoothstep(0.55, 1.0, e));
      col = mix(hot * 1.65, tex.rgb, smoothstep(0.7, 1.0, e));
    }

    gl_FragColor = vec4(col, tex.a * uOpacity);
  }
`;

const EMBER_VERTEX_SHADER = /* glsl */ `
  attribute float aSeed;
  uniform float uBurn;
  varying float vAge;
  varying float vSeed;

  void main() {
    float spawn = aSeed * 0.45;
    float age = clamp((uBurn - spawn) / 0.55, 0.0, 1.0);
    vAge = age;
    vSeed = aSeed;

    vec3 pos = position;
    // Turbulent upward & outward pixel scatter
    float swirl = sin(aSeed * 25.1 + age * 5.0) * 0.14 * age;
    pos.x += (cos(aSeed * 19.7) * 0.32 * age) + swirl;
    pos.y += (0.48 + fract(aSeed * 7.3) * 0.55) * age * age;
    pos.z += sin(aSeed * 31.3) * 0.28 * age;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float activeMask = step(0.001, age) * (1.0 - step(0.999, age));
    gl_PointSize = activeMask * (4.5 + fract(aSeed * 11.7) * 4.0) * (1.0 - age * 0.45) * (5.2 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const EMBER_FRAGMENT_SHADER = /* glsl */ `
  varying float vAge;
  varying float vSeed;

  void main() {
    if (vAge <= 0.001 || vAge >= 0.999) discard;
    // Pure crisp square pixel particle (no circular mask)
    vec3 emberA = vec3(1.0, 0.416, 0.0);  // #FF6A00
    vec3 emberB = vec3(1.0, 0.800, 0.0);  // #FFCC00
    vec3 emberC = vec3(0.796, 1.0, 0.0);  // #CBFF00
    vec3 ash = vec3(0.118, 0.133, 0.149); // dark ash gray

    vec3 hot = vSeed > 0.72 ? emberC : mix(emberA, emberB, fract(vSeed * 5.3));
    vec3 col = mix(hot * 1.45, ash, smoothstep(0.18, 0.78, vAge));
    float alpha = (1.0 - smoothstep(0.55, 1.0, vAge));
    gl_FragColor = vec4(col, alpha);
  }
`;

export function StackVortex3D() {
  const { size } = useThree();
  const uiState = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);
  const isLight = uiState.theme === "light";
  const groupRef = useRef<THREE.Group>(null);
  const itemGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const pointsRef = useRef<THREE.Points>(null);

  const progressRef = useRef(0);
  const idleAngleRef = useRef(0);
  const speedMultRef = useRef(1);
  const hoveredIndexRef = useRef<number | null>(null);
  const hoverScalesRef = useRef<number[]>(stackItems.map(() => 1));

  // Uniform radius 1.55 helical orbit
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
        seed: ((idx * 0.3719) % 1) + 0.13,
      };
    });
  }, []);

  const textures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return stackItems.map((item) => createLogoTileTexture(item.id, isLight));
  }, [isLight]);

  const tileMaterials = useMemo(() => {
    if (typeof document === "undefined") return [];
    return stackItems.map((_, idx) =>
      new THREE.ShaderMaterial({
        vertexShader: BURN_VERTEX_SHADER,
        fragmentShader: BURN_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: null },
          uOpacity: { value: 0 },
          uBurn: { value: 0 },
          uSeed: { value: ((idx * 0.3719) % 1) + 0.13 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
  }, []);

  useEffect(() => {
    tileMaterials.forEach((mat, idx) => {
      mat.uniforms.uMap.value = textures[idx] ?? null;
    });
  }, [tileMaterials, textures]);

  const particleData = useMemo(() => {
    const total = stackItems.length * PARTICLES_PER_TILE;
    const positions = new Float32Array(total * 3);
    const seeds = new Float32Array(total);
    const offsets = new Float32Array(total * 2);

    const rand = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    for (let i = 0; i < total; i++) {
      seeds[i] = rand(i + 1);
      offsets[i * 2] = (rand(i * 2 + 13) - 0.5) * (TILE_SIZE * 0.86);
      offsets[i * 2 + 1] = (rand(i * 2 + 71) - 0.5) * (TILE_SIZE * 0.86);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: EMBER_VERTEX_SHADER,
      fragmentShader: EMBER_FRAGMENT_SHADER,
      uniforms: {
        uBurn: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });

    return { geometry, material, positions, offsets };
  }, []);

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex.dispose());
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      tileMaterials.forEach((mat) => mat.dispose());
    };
  }, [tileMaterials]);

  useEffect(() => {
    return () => {
      particleData.geometry.dispose();
      particleData.material.dispose();
      hoveredIndexRef.current = null;
      document.body.style.cursor = "auto";
      if (getSceneUIState().hoveredStackId !== null) {
        setSceneUIState({ hoveredStackId: null });
      }
    };
  }, [particleData]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const ui = getSceneUIState();
    const isDesktop = size.width >= 1024;
    const workEnter = THREE.MathUtils.clamp(sceneMotion.workEnter, 0, 1);
    const isBurning = workEnter > 0.001 && workEnter < 0.32;
    const hardHide =
      workEnter >= 0.32 ||
      ui.activeSection === "contact" ||
      ui.activeRoute === "project";

    const rawTarget =
      isDesktop && ui.activeRoute === "home" && !ui.reducedMotion && !hardHide
        ? isBurning
          ? 1
          : THREE.MathUtils.clamp(sceneMotion.aboutVortex, 0, 1)
        : 0;

    group.position.y = 0;
    group.position.z = 0;
    group.rotation.set(0, 0, 0);

    // Lock progressRef at 1.0 while burning so tiles stay strictly in place
    if (isBurning && isDesktop && ui.activeRoute === "home" && !ui.reducedMotion) {
      progressRef.current = 1;
    } else {
      progressRef.current = THREE.MathUtils.damp(progressRef.current, rawTarget, 5.5, dt);
    }
    const v = progressRef.current;
    group.visible = !hardHide && v > 0.015;

    if (!group.visible) {
      if (pointsRef.current) pointsRef.current.visible = false;
      if (hoveredIndexRef.current !== null || ui.hoveredStackId !== null) {
        hoveredIndexRef.current = null;
        document.body.style.cursor = "auto";
        setSceneUIState({ hoveredStackId: null });
      }
      return;
    }

    if (workEnter > 0.02 && (hoveredIndexRef.current !== null || ui.hoveredStackId !== null)) {
      hoveredIndexRef.current = null;
      document.body.style.cursor = "auto";
      setSceneUIState({ hoveredStackId: null });
    }

    // Stage 1 (workEnter 0.00 -> 0.32): pixel burn / char disintegration
    const burn = THREE.MathUtils.clamp(workEnter / 0.32, 0, 1);

    // Ultra-subtle micro-drift on logo hover (0.035), proximity slowdown (0.25), calm drift (1.0).
    // During burn, smoothly decelerate orbit via (1 - burn)^2 instead of snapping to 0.
    const dist = Math.hypot(sceneMotion.pointerX, sceneMotion.pointerY);
    const targetSpeedMult = isBurning
      ? (1 - burn) * (1 - burn)
      : hoveredIndexRef.current !== null
        ? 0.035
        : dist < 0.65
          ? 0.25
          : 1.0;
    speedMultRef.current = THREE.MathUtils.damp(speedMultRef.current, targetSpeedMult, 4.5, dt);
    idleAngleRef.current += dt * 0.085 * speedMultRef.current;

    const scrollAngle = v * Math.PI * 0.55;
    const eased = 1 - Math.pow(1 - v, 3);
    const elapsed = state.clock.elapsedTime;
    const emitParticles = burn > 0.02 && burn < 1.0;
    const posAttr = particleData.geometry.getAttribute("position") as THREE.BufferAttribute;

    for (let i = 0; i < slots.length; i++) {
      const itemGroup = itemGroupRefs.current[i];
      const tileMat = tileMaterials[i];
      if (!itemGroup || !tileMat) continue;

      const slot = slots[i];
      const isHovered = hoveredIndexRef.current === i && workEnter <= 0.02;
      const theta = slot.baseAngle + idleAngleRef.current + scrollAngle;

      // Keep tiles locked on uniform radius 1.55 while burning
      const r = slot.radius * THREE.MathUtils.lerp(0.75, 1.0, eased);
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const floatY = isBurning ? 0 : Math.sin(elapsed * 0.9 + slot.phase) * 0.03 * speedMultRef.current;
      const y = slot.baseY * eased + floatY;

      itemGroup.position.set(x, y, z);

      // Natural outward 3D orientation along radial normal (never billboard toward camera)
      const rotY = Math.atan2(x, z);
      itemGroup.rotation.y = rotY;
      itemGroup.rotation.x = -slot.heightNorm * 0.08;
      itemGroup.rotation.z = 0.04;

      const depthFactor = THREE.MathUtils.clamp((z + MAX_RADIUS) / (MAX_RADIUS * 2), 0.45, 1.0);
      const targetHoverScale = isHovered ? 1.1 : 1.0;
      hoverScalesRef.current[i] = THREE.MathUtils.damp(
        hoverScalesRef.current[i],
        targetHoverScale,
        8.5,
        dt
      );

      const finalScale = eased * THREE.MathUtils.lerp(0.84, 1.0, depthFactor) * hoverScalesRef.current[i];
      itemGroup.scale.set(finalScale, finalScale, 1);

      tileMat.uniforms.uOpacity.value =
        eased * (isHovered ? 1.0 : THREE.MathUtils.clamp(0.45 + depthFactor * 0.55, 0.45, 0.98));
      tileMat.uniforms.uBurn.value = burn;

      if (emitParticles) {
        const cosR = Math.cos(rotY);
        const sinR = Math.sin(rotY);
        const baseIdx = i * PARTICLES_PER_TILE;
        for (let p = 0; p < PARTICLES_PER_TILE; p++) {
          const pi = baseIdx + p;
          const ox = particleData.offsets[pi * 2] * finalScale;
          const oy = particleData.offsets[pi * 2 + 1] * finalScale;
          particleData.positions[pi * 3] = x + ox * cosR;
          particleData.positions[pi * 3 + 1] = y + oy;
          particleData.positions[pi * 3 + 2] = z - ox * sinR;
        }
      }
    }

    if (pointsRef.current) {
      pointsRef.current.visible = emitParticles;
      if (emitParticles) {
        posAttr.needsUpdate = true;
        particleData.material.uniforms.uBurn.value = burn;
      }
    }
  });

  if (tileMaterials.length === 0) return null;

  return (
    <group ref={groupRef} visible={false}>
      {slots.map((slot, idx) => (
        <group
          key={slot.id}
          ref={(el) => {
            itemGroupRefs.current[idx] = el;
          }}
        >
          {/* Authentic original-color brand logo tile with pixel-burn ShaderMaterial */}
          <mesh
            material={tileMaterials[idx]}
            onPointerOver={(e) => {
              if (sceneMotion.workEnter > 0.02) return;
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
          </mesh>
        </group>
      ))}

      {/* Square pixel ember / ash disintegration particles */}
      <points
        ref={pointsRef}
        visible={false}
        geometry={particleData.geometry}
        material={particleData.material}
        frustumCulled={false}
      />
    </group>
  );
}
