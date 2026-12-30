"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { projects, type ProjectItem } from "@/data/projects";
import {
  getSceneUIState,
  sceneMotion,
  setSceneUIState,
  subscribeSceneUI,
} from "@/lib/sceneState";

const COLS = 4;
const ROWS = 3;
const TILE_SIZE = 1.18;
const GAP = 0.08;
const STEP = TILE_SIZE + GAP;
const SPAN_X = COLS * STEP;
const SPAN_Y = ROWS * STEP;
const REST_Z = 1.35;

// Concave inward curvature: outer edges pull toward viewer (+Z)
const CURVE_X = 0.095;
const CURVE_Y = 0.055;

function curveZAt(x: number, y: number): number {
  return x * x * CURVE_X + y * y * CURVE_Y;
}

function wrap(value: number, span: number): number {
  return ((((value + span * 0.5) % span) + span) % span) - span * 0.5;
}

function drawProjectGraphic(
  ctx: CanvasRenderingContext2D,
  project: ProjectItem,
  isLight: boolean
) {
  ctx.save();
  ctx.translate(512, 512);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const surface = isLight ? "#D8E4EC" : "#102C40";
  const surfaceHi = isLight ? "#C1D4E2" : "#184260";
  const panelBg = isLight ? "#FFFFFF" : "#08141E";
  const cardBg = isLight ? "#F7FAFC" : "#0A1C29";
  const ink = isLight ? "#102C40" : "#F7FAFC";
  const muted = isLight ? "rgba(16, 44, 64, 0.34)" : "rgba(184, 204, 217, 0.35)";
  const line = (a: number) =>
    isLight ? `rgba(16, 44, 64, ${a})` : `rgba(247, 250, 252, ${a})`;
  const lime = isLight ? "#88B000" : "#CBFF00";

  // Subtle concentric halo backdrop
  const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 320);
  glow.addColorStop(0, isLight ? "rgba(16, 44, 64, 0.08)" : "rgba(16, 44, 64, 0.65)");
  glow.addColorStop(1, isLight ? "rgba(238, 244, 248, 0)" : "rgba(5, 11, 17, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 320, 0, Math.PI * 2);
  ctx.fill();

  switch (project.id) {
    case "01": {
      // Atlas Inventory: stacked isometric warehouse rack + active telemetry bars
      const layers = [-88, -12, 64];
      layers.forEach((ly, i) => {
        ctx.fillStyle = i === 1 ? surfaceHi : surface;
        ctx.strokeStyle = i === 2 ? line(0.55) : line(0.22);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, ly - 54);
        ctx.lineTo(186, ly + 8);
        ctx.lineTo(0, ly + 70);
        ctx.lineTo(-186, ly + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner slot grid lines
        ctx.strokeStyle = line(0.12);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-93, ly - 23);
        ctx.lineTo(93, ly + 39);
        ctx.moveTo(93, ly - 23);
        ctx.lineTo(-93, ly + 39);
        ctx.stroke();
      });

      // Live vertical stock bars & lime status node
      const bars = [-110, -55, 0, 55, 110];
      const heights = [46, 84, 128, 72, 102];
      bars.forEach((bx, idx) => {
        ctx.fillStyle = idx === 2 ? lime : line(0.75);
        ctx.fillRect(bx - 10, 152 - heights[idx], 20, heights[idx]);
      });
      ctx.fillStyle = lime;
      ctx.beginPath();
      ctx.arc(0, -142, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "02": {
      // Kinetik Type Specimen: architectural glyph metrics frame + wireframe 'Aa'
      ctx.strokeStyle = line(0.14);
      ctx.lineWidth = 2;
      [-140, -68, 72, 140].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(-240, y);
        ctx.lineTo(240, y);
        ctx.stroke();
      });
      // Lime optical axis
      ctx.strokeStyle = lime;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -190);
      ctx.lineTo(0, 190);
      ctx.stroke();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.font = "700 220px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeText("Aa", 0, 12);
      ctx.fillStyle = line(0.14);
      ctx.fillText("Aa", 0, 12);
      break;
    }

    case "03": {
      // Runway Courier: twin mobile route mockup + waypoint polyline
      ctx.fillStyle = panelBg;
      ctx.strokeStyle = line(0.32);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-142, -218, 284, 436, 36);
      ctx.fill();
      ctx.stroke();

      // Subtle map grid inside screen
      ctx.strokeStyle = line(0.08);
      ctx.lineWidth = 1.5;
      for (let i = -100; i <= 100; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, -172);
        ctx.lineTo(i, 172);
        ctx.stroke();
      }
      for (let j = -140; j <= 140; j += 56) {
        ctx.beginPath();
        ctx.moveTo(-114, j);
        ctx.lineTo(114, j);
        ctx.stroke();
      }

      // Courier route path
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-76, 118);
      ctx.lineTo(-22, 42);
      ctx.lineTo(44, 6);
      ctx.lineTo(26, -68);
      ctx.lineTo(78, -126);
      ctx.stroke();

      // Waypoint markers
      [
        [-76, 118, false],
        [44, 6, false],
        [78, -126, true],
      ].forEach(([x, y, active]) => {
        ctx.fillStyle = active ? lime : ink;
        ctx.beginPath();
        ctx.arc(x as number, y as number, active ? 11 : 7, 0, Math.PI * 2);
        ctx.fill();
      });
      // Top speaker notch
      ctx.fillStyle = muted;
      ctx.fillRect(-38, -196, 76, 6);
      break;
    }

    case "04": {
      // Ledgerly: stacked invoice cards + reconciliation bar chart
      ctx.fillStyle = surface;
      ctx.strokeStyle = line(0.2);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-214, -158, 360, 224, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = cardBg;
      ctx.strokeStyle = line(0.42);
      ctx.beginPath();
      ctx.roundRect(-146, -86, 360, 248, 16);
      ctx.fill();
      ctx.stroke();

      // Card lines
      ctx.fillStyle = muted;
      ctx.fillRect(-108, -42, 128, 10);
      ctx.fillRect(-108, -18, 84, 8);

      // Bar series
      const series = [48, 86, 64, 116, 98, 140];
      series.forEach((h, i) => {
        ctx.fillStyle = i === 5 ? lime : line(0.72);
        ctx.fillRect(-106 + i * 48, 124 - h, 28, h);
      });
      break;
    }

    case "05": {
      // Fieldnote: mobile inspection checklist + photo evidence grid
      ctx.fillStyle = panelBg;
      ctx.strokeStyle = line(0.32);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-156, -214, 312, 428, 32);
      ctx.fill();
      ctx.stroke();

      // 2x2 photo tiles
      const quads: [number, number][] = [
        [-116, -152],
        [8, -152],
        [-116, -42],
        [8, -42],
      ];
      quads.forEach(([qx, qy], i) => {
        ctx.fillStyle = i === 3 ? surfaceHi : surface;
        ctx.strokeStyle = i === 3 ? lime : line(0.18);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(qx, qy, 108, 92, 10);
        ctx.fill();
        ctx.stroke();
      });

      // Checklist rows
      [88, 128, 168].forEach((ry, i) => {
        ctx.fillStyle = i === 0 ? lime : line(0.4);
        ctx.beginPath();
        ctx.arc(-98, ry, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i === 0 ? ink : muted;
        ctx.fillRect(-74, ry - 4, 178 - i * 24, 8);
      });
      break;
    }

    default: {
      // 06 Forma Design System: atomic token matrix + component blocks
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const x = -188 + c * 134;
          const y = -188 + r * 134;
          const isAccent = r === 0 && c === 2;
          const isHero = r === 1 && c === 1;
          ctx.fillStyle = isAccent ? lime : isHero ? surfaceHi : surface;
          ctx.strokeStyle = line(0.22);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(x, y, 108, 108, isHero ? 54 : 18);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.strokeStyle = line(0.18);
      ctx.lineWidth = 2;
      ctx.strokeRect(-216, -216, 432, 432);
      break;
    }
  }

  ctx.restore();
}

function createSquareCellTexture(
  project: ProjectItem,
  isLight: boolean
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Obsidian dark cell (#050B11) vs crisp light studio cell (#EEF4F8)
    ctx.fillStyle = isLight ? "#EEF4F8" : "#050B11";
    ctx.fillRect(0, 0, size, size);

    // Subtle blueprint technical grid
    ctx.strokeStyle = isLight ? "rgba(16, 44, 64, 0.05)" : "rgba(247, 250, 252, 0.035)";
    ctx.lineWidth = 1;
    for (let i = 128; i < size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    // Centered 1:1 procedural architectural graphic
    drawProjectGraphic(ctx, project, isLight);

    // Crisp hairline cell border
    ctx.strokeStyle = isLight ? "rgba(16, 44, 64, 0.16)" : "rgba(247, 250, 252, 0.14)";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    // Corner micro-crosshairs
    ctx.strokeStyle = isLight ? "rgba(16, 44, 64, 0.3)" : "rgba(247, 250, 252, 0.28)";
    ctx.lineWidth = 2;
    const ch = 18;
    [
      [26, 26],
      [size - 26, 26],
      [26, size - 26],
      [size - 26, size - 26],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx - ch / 2, cy);
      ctx.lineTo(cx + ch / 2, cy);
      ctx.moveTo(cx, cy - ch / 2);
      ctx.lineTo(cx, cy + ch / 2);
      ctx.stroke();
    });

    // Top-left category / role mono micro-tag
    ctx.fillStyle = isLight ? "#88B000" : "#CBFF00";
    ctx.beginPath();
    ctx.arc(54, 62, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isLight ? "rgba(16, 44, 64, 0.72)" : "#B8CCD9";
    ctx.font = "500 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `${project.id}  /  ${project.category.toUpperCase()} · ${project.role.toUpperCase()}`,
      72,
      63
    );

    // Top-right crisp project title
    ctx.fillStyle = isLight ? "#102C40" : "#F7FAFC";
    ctx.font = "700 26px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(project.title, size - 48, 63);

    // Bottom-left stack tags
    ctx.fillStyle = isLight ? "rgba(16, 44, 64, 0.56)" : "#6E8CA0";
    ctx.font = "500 19px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.fillText(project.stack.slice(0, 3).join("  ·  ").toUpperCase(), 48, size - 54);

    // Bottom-right year + arrow
    ctx.fillStyle = isLight ? "rgba(16, 44, 64, 0.72)" : "#B8CCD9";
    ctx.textAlign = "right";
    ctx.fillText(`${project.year}  ↗`, size - 48, size - 54);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const VERTEX_SHADER = /* glsl */ `
  uniform vec2 uTilePos;
  uniform vec2 uScale;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    // CRT TV power-on scaling applied prior to concave projection so scanline wraps smoothly
    vec2 scaledPos = position.xy * uScale;
    vec2 worldXY = uTilePos + scaledPos;
    float zCurve = (worldXY.x * worldXY.x * ${CURVE_X.toFixed(4)}) + (worldXY.y * worldXY.y * ${CURVE_Y.toFixed(4)});
    float baseZ = (uTilePos.x * uTilePos.x * ${CURVE_X.toFixed(4)}) + (uTilePos.y * uTilePos.y * ${CURVE_Y.toFixed(4)});
    vec3 displaced = vec3(scaledPos.x, scaledPos.y, (zCurve - baseZ) + uHover * 0.16);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHover;
  uniform float uFlash;
  uniform float uIsLight;
  varying vec2 vUv;

  void main() {
    vec2 zoomedUv = (vUv - 0.5) * (1.0 - uHover * 0.035) + 0.5;
    vec4 tex = texture2D(uMap, zoomedUv);

    // Crisp luminous edge highlight on hover
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float border = (1.0 - smoothstep(0.0, 0.012, edgeDist)) * uHover;
    vec3 lime = vec3(0.796, 1.0, 0.0);
    vec3 ice = vec3(0.969, 0.980, 0.988);
    vec3 navy = vec3(0.063, 0.173, 0.251);
    vec3 crtPhosphor = mix(ice, vec3(0.88, 1.0, 0.58), 0.28);
    vec3 hoverBase = mix(tex.rgb * (1.0 + uHover * 0.10), tex.rgb * (1.0 - uHover * 0.03), uIsLight);
    vec3 edgeColor = mix(mix(ice, lime, 0.72), mix(navy, lime, 0.35), uIsLight);
    vec3 col = hoverBase
      + crtPhosphor * uFlash * 1.15
      + edgeColor * border * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface GridTileSlot {
  key: string;
  baseX: number;
  baseY: number;
  projectIndex: number;
  crtDelay: number;
}

// Deterministic 4x3 (12 tiles): each of the 6 projects appears EXACTLY twice,
// with zero horizontal or vertical adjacency (including wrap-around edges).
const SHUFFLED_INDICES = [
  0, 3, 1, 4,
  2, 5, 0, 3,
  4, 1, 5, 2,
];

// Staggered organic center-out CRT power-on order across the 12 tiles
const CRT_ORDER = [5, 6, 1, 10, 2, 9, 4, 7, 0, 11, 3, 8];
const CRT_TILE_DUR = 0.36;

const GRID_SLOTS: GridTileSlot[] = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const idx = r * COLS + c;
    const orderPos = CRT_ORDER.indexOf(idx);
    GRID_SLOTS.push({
      key: `${r}-${c}`,
      baseX: (c - (COLS - 1) / 2) * STEP,
      baseY: (r - (ROWS - 1) / 2) * STEP,
      projectIndex: SHUFFLED_INDICES[idx] % projects.length,
      crtDelay: (orderPos / 11) * 0.62,
    });
  }
}

export function ProjectStage3D() {
  const router = useRouter();
  const { size, gl } = useThree();
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);
  const isLight = ui.theme === "light";

  const stageRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hoveredSlotRef = useRef<number | null>(null);

  // Drag / pan inertia state
  const panRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    distance: 0,
  });

  const inWorkWindow =
    ui.activeRoute === "home" &&
    ui.activeSection !== "contact" &&
    size.width >= 768;

  const isActive = inWorkWindow;

  const geometry = useMemo(() => new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE, 18, 18), []);

  const blueprintTextures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return projects.map((project) => createSquareCellTexture(project, isLight));
  }, [isLight]);

  const [coverTextures, setCoverTextures] = useState<(THREE.Texture | null)[]>(() =>
    projects.map(() => null)
  );

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    const loaded: THREE.Texture[] = [];

    projects.forEach((project, idx) => {
      if (!project.mockup.cover) return;
      loader.load(project.mockup.cover, (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        loaded.push(tex);
        setCoverTextures((prev) => {
          const next = [...prev];
          next[idx] = tex;
          return next;
        });
      });
    });

    return () => {
      active = false;
      loaded.forEach((tex) => tex.dispose());
    };
  }, []);

  const materials = useMemo(() => {
    return GRID_SLOTS.map((slot) => {
      return new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: null },
          uTilePos: { value: new THREE.Vector2(slot.baseX, slot.baseY) },
          uScale: { value: new THREE.Vector2(0.04, 0.028) },
          uHover: { value: 0 },
          uFlash: { value: 0 },
          uIsLight: { value: 0 },
        },
        transparent: false,
        depthWrite: true,
      });
    });
  }, []);

  useEffect(() => {
    materials.forEach((mat, idx) => {
      const slot = GRID_SLOTS[idx];
      const tex =
        coverTextures[slot.projectIndex] ??
        blueprintTextures[slot.projectIndex] ??
        null;
      mat.uniforms.uMap.value = tex;
      mat.uniforms.uIsLight.value = isLight ? 1 : 0;
    });
  }, [materials, blueprintTextures, coverTextures, isLight]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      blueprintTextures.forEach((tex) => tex.dispose());
    };
  }, [blueprintTextures]);

  useEffect(() => {
    return () => {
      materials.forEach((mat) => mat.dispose());
    };
  }, [materials]);

  // Smooth drag/pan listeners on canvas element (so HUD buttons remain clickable)
  useEffect(() => {
    if (!isActive) {
      dragRef.current.active = false;
      hoveredSlotRef.current = null;
      document.body.style.cursor = "auto";
      if (getSceneUIState().hoveredProjectIndex !== null) {
        setSceneUIState({ hoveredProjectIndex: null });
      }
      return;
    }

    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (sceneMotion.workEnter < 0.72) return;
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.distance = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.distance += Math.hypot(dx, dy);

      const scale = 0.0068;
      panRef.current.x += dx * scale;
      panRef.current.y -= dy * scale;
      panRef.current.vx = dx * scale;
      panRef.current.vy = -dy * scale;
    };

    const onPointerUp = () => {
      dragRef.current.active = false;
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [isActive, gl]);

  useFrame((_, delta) => {
    const stage = stageRef.current;
    if (!stage) return;

    const dt = Math.min(delta, 0.05);
    const workEnter = THREE.MathUtils.clamp(sceneMotion.workEnter, 0, 1);

    // Stage 3 (workEnter 0.68 -> 1.00): hidden until H finishes passing camera
    if (!inWorkWindow || workEnter < 0.68) {
      stage.visible = false;
      if (hoveredSlotRef.current !== null) {
        hoveredSlotRef.current = null;
        document.body.style.cursor = "auto";
        setSceneUIState({ hoveredProjectIndex: null });
      }
      return;
    }

    stage.visible = true;
    stage.position.z = REST_Z;
    stage.scale.setScalar(1);

    const crtMaster = THREE.MathUtils.clamp((workEnter - 0.68) / 0.32, 0, 1);

    // Inertia decay when released
    if (!dragRef.current.active) {
      panRef.current.x += panRef.current.vx;
      panRef.current.y += panRef.current.vy;
      const friction = Math.pow(0.08, dt);
      panRef.current.vx *= friction;
      panRef.current.vy *= friction;
    }

    // Static on scroll: moves only via drag inertia + subtle pointer parallax
    const parallaxX = ui.reducedMotion ? 0 : -sceneMotion.pointerX * 0.2;
    const parallaxY = ui.reducedMotion ? 0 : -sceneMotion.pointerY * 0.14;

    const offsetX = panRef.current.x + parallaxX;
    const offsetY = panRef.current.y + parallaxY;

    for (let i = 0; i < GRID_SLOTS.length; i++) {
      const mesh = meshRefs.current[i];
      const mat = materials[i];
      if (!mesh || !mat) continue;

      const slot = GRID_SLOTS[i];
      const localOn = THREE.MathUtils.clamp((crtMaster - slot.crtDelay) / CRT_TILE_DUR, 0, 1);

      if (localOn <= 0.001) {
        mesh.visible = false;
        continue;
      }

      mesh.visible = true;

      let sx = 1;
      let sy = 1;
      let flash = 0;

      if (localOn <= 0.42) {
        // Phase A: bright horizontal CRT scanline expands from center
        const p = localOn / 0.42;
        sx = THREE.MathUtils.lerp(0.04, 1.0, p);
        sy = 0.028;
        flash = THREE.MathUtils.lerp(1.0, 0.35, p);
      } else {
        // Phase B: vertical CRT open + phosphor decay with tiny settle tick
        const p = (localOn - 0.42) / 0.58;
        const easeOutCubic = 1 - Math.pow(1 - p, 3);
        sx = 1.0;
        sy = THREE.MathUtils.lerp(0.028, 1.0, easeOutCubic);
        flash = THREE.MathUtils.lerp(0.35, 0.0, p) + (p > 0.72 && p < 0.78 ? 0.07 : 0);
      }

      const wx = wrap(slot.baseX + offsetX, SPAN_X);
      const wy = wrap(slot.baseY + offsetY, SPAN_Y);
      const wz = curveZAt(wx, wy);

      mesh.position.set(wx, wy, wz);
      mat.uniforms.uTilePos.value.set(wx, wy);
      mat.uniforms.uScale.value.set(sx, sy);
      mat.uniforms.uFlash.value = flash;

      const isHovered = localOn >= 0.9 && hoveredSlotRef.current === i;
      mat.uniforms.uHover.value = THREE.MathUtils.damp(
        mat.uniforms.uHover.value,
        isHovered ? 1 : 0,
        10,
        dt
      );
    }
  });

  if (blueprintTextures.length === 0) return null;

  return (
    <group ref={stageRef} visible={false}>
      {GRID_SLOTS.map((slot, idx) => {
        const project = projects[slot.projectIndex];
        return (
          <mesh
            key={slot.key}
            ref={(el) => {
              meshRefs.current[idx] = el;
            }}
            geometry={geometry}
            material={materials[idx]}
            onPointerOver={(e) => {
              if (!isActive || sceneMotion.workEnter < 0.72) return;
              e.stopPropagation();
              hoveredSlotRef.current = idx;
              setSceneUIState({ hoveredProjectIndex: slot.projectIndex });
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              if (hoveredSlotRef.current === idx) {
                hoveredSlotRef.current = null;
                setSceneUIState({ hoveredProjectIndex: null });
                document.body.style.cursor = "auto";
              }
            }}
            onClick={(e) => {
              if (!isActive || sceneMotion.workEnter < 0.72 || dragRef.current.distance >= 6) return;
              e.stopPropagation();
              document.body.style.cursor = "auto";
              router.push(`/work/${project.slug}`);
            }}
          />
        );
      })}
    </group>
  );
}
