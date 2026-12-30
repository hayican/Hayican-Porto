"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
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

const COLS = 3;
const ROWS = 2;
const TILE_SIZE = 1.48;
const GAP = 0.14;
const STEP = TILE_SIZE + GAP;
const REST_Z = -0.35;
const PAN_MAX_X = 0.55;
const PAN_MAX_Y = 0.3;

// Concave inward curvature: outer edges pull toward viewer (+Z)
const CURVE_X = 0.08;
const CURVE_Y = 0.045;

function curveZAt(x: number, y: number): number {
  return x * x * CURVE_X + y * y * CURVE_Y;
}

function drawProjectGraphic(ctx: CanvasRenderingContext2D, project: ProjectItem) {
  ctx.save();
  ctx.translate(512, 512);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const surface = "#102C40";
  const surfaceHi = "#163B54";
  const panelBg = "#08141E";
  const cardBg = "#0A1C29";
  const ink = "#F7FAFC";
  const muted = "rgba(184, 204, 217, 0.35)";
  const line = (a: number) => `rgba(247, 250, 252, ${a})`;
  const lime = "#CBFF00";

  // Subtle concentric halo backdrop
  const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 320);
  glow.addColorStop(0, "rgba(16, 44, 64, 0.65)");
  glow.addColorStop(1, "rgba(5, 11, 17, 0)");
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

function drawCellChrome(
  ctx: CanvasRenderingContext2D,
  size: number,
  project: ProjectItem
) {
  // Crisp hairline cell border
  ctx.strokeStyle = "rgba(247, 250, 252, 0.14)";
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  // Corner micro-crosshairs
  ctx.strokeStyle = "rgba(247, 250, 252, 0.28)";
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
  ctx.fillStyle = "#CBFF00";
  ctx.beginPath();
  ctx.arc(54, 62, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#B8CCD9";
  ctx.font = "500 20px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `${project.category.toUpperCase()} · ${project.role.toUpperCase()}`,
    72,
    63
  );

  // Top-right crisp project title
  ctx.fillStyle = "#F7FAFC";
  ctx.font = "700 26px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(project.title, size - 48, 63);

  // Bottom-left stack tags
  ctx.fillStyle = "#6E8CA0";
  ctx.font = "500 19px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "left";
  ctx.fillText(project.stack.slice(0, 3).join("  ·  ").toUpperCase(), 48, size - 54);

  // Bottom-right year + arrow
  ctx.fillStyle = "#B8CCD9";
  ctx.textAlign = "right";
  ctx.fillText(`${project.year}  ↗`, size - 48, size - 54);
}

function createSquareCellTexture(project: ProjectItem): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  if (ctx) {
    // Dark obsidian cell (#050B11)
    ctx.fillStyle = "#050B11";
    ctx.fillRect(0, 0, size, size);

    // Subtle blueprint technical grid
    ctx.strokeStyle = "rgba(247, 250, 252, 0.035)";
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

    // Immediate procedural paint so there is no blank flash
    drawProjectGraphic(ctx, project);
    drawCellChrome(ctx, size, project);

    if (project.mockup.cover) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = "#050B11";
        ctx.fillRect(0, 0, size, size);

        // Cover-fit image across 1024x1024
        const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

        // Top/bottom gradient scrims so HUD chrome stays legible
        const topScrim = ctx.createLinearGradient(0, 0, 0, 150);
        topScrim.addColorStop(0, "rgba(5, 11, 17, 0.78)");
        topScrim.addColorStop(1, "rgba(5, 11, 17, 0)");
        ctx.fillStyle = topScrim;
        ctx.fillRect(0, 0, size, 150);

        const bottomScrim = ctx.createLinearGradient(0, size - 150, 0, size);
        bottomScrim.addColorStop(0, "rgba(5, 11, 17, 0)");
        bottomScrim.addColorStop(1, "rgba(5, 11, 17, 0.82)");
        ctx.fillStyle = bottomScrim;
        ctx.fillRect(0, size - 150, size, 150);

        drawCellChrome(ctx, size, project);
        texture.needsUpdate = true;
      };
      img.src = project.mockup.cover;
    }
  }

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
  uniform float uFade;
  varying vec2 vUv;

  void main() {
    vec2 zoomedUv = (vUv - 0.5) * (1.0 - uHover * 0.035) + 0.5;
    vec4 tex = texture2D(uMap, zoomedUv);

    // Crisp luminous edge highlight on hover
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float border = (1.0 - smoothstep(0.0, 0.012, edgeDist)) * uHover;
    vec3 lime = vec3(0.796, 1.0, 0.0);
    vec3 ice = vec3(0.969, 0.980, 0.988);
    vec3 crtPhosphor = mix(ice, vec3(0.88, 1.0, 0.58), 0.28);
    vec3 col = tex.rgb * (1.0 + uHover * 0.10)
      + crtPhosphor * uFlash * 1.15
      + mix(ice, lime, 0.72) * border * 0.85;

    // Dissolve seamlessly into dark obsidian footer (#061119) on contact exit
    col = mix(col, vec3(0.0235, 0.0667, 0.0980), uFade);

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

// Deterministic 3x2 (6 unique tiles, zero duplicates)
const SHUFFLED_INDICES = [0, 1, 2, 3, 4, 5];

// Staggered organic center-out CRT power-on order across the 6 tiles
const CRT_ORDER = [1, 4, 0, 5, 2, 3];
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
      crtDelay: (orderPos / 5) * 0.62,
    });
  }
}

export function ProjectStage3D() {
  const router = useRouter();
  const { size, gl } = useThree();
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);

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
    (ui.activeSection === "work" ||
      ui.activeSection === "about" ||
      ui.activeSection === "contact") &&
    size.width >= 768;

  const isActive = inWorkWindow;

  const geometry = useMemo(() => new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE, 18, 18), []);

  const blueprintTextures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return projects.map((project) => createSquareCellTexture(project));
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
          uFade: { value: 0 },
        },
        transparent: false,
        depthWrite: true,
      });
    });
  }, []);

  useEffect(() => {
    materials.forEach((mat, idx) => {
      const slot = GRID_SLOTS[idx];
      mat.uniforms.uMap.value = blueprintTextures[slot.projectIndex] ?? null;
    });
  }, [materials, blueprintTextures]);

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
      if (sceneMotion.workEnter < 0.72 || sceneMotion.contactEnter > 0.15) return;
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
      const nx = panRef.current.x + dx * scale;
      const ny = panRef.current.y - dy * scale;
      panRef.current.x = THREE.MathUtils.clamp(nx, -PAN_MAX_X, PAN_MAX_X);
      panRef.current.y = THREE.MathUtils.clamp(ny, -PAN_MAX_Y, PAN_MAX_Y);
      panRef.current.vx = nx === panRef.current.x ? dx * scale : 0;
      panRef.current.vy = ny === panRef.current.y ? -dy * scale : 0;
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
    const contactEnter = THREE.MathUtils.clamp(sceneMotion.contactEnter, 0, 1);

    // Stage 3 (workEnter 0.68 -> 1.00): hidden until H finishes passing camera or footer covers fully
    if (!inWorkWindow || workEnter < 0.68 || contactEnter >= 0.98) {
      stage.visible = false;
      if (hoveredSlotRef.current !== null) {
        hoveredSlotRef.current = null;
        document.body.style.cursor = "auto";
        setSceneUIState({ hoveredProjectIndex: null });
      }
      return;
    }

    if (contactEnter > 0.15) {
      dragRef.current.active = false;
      if (hoveredSlotRef.current !== null) {
        hoveredSlotRef.current = null;
        document.body.style.cursor = "auto";
        setSceneUIState({ hoveredProjectIndex: null });
      }
    }

    stage.visible = true;
    const exitEase = contactEnter * contactEnter * (3 - 2 * contactEnter);
    const targetY = -0.08 + exitEase * 2.9;
    const targetZ = REST_Z - exitEase * 3.6;
    const targetScale = 1 - exitEase * 0.16;
    stage.position.y = THREE.MathUtils.damp(stage.position.y, targetY, 8.5, dt);
    stage.position.z = THREE.MathUtils.damp(stage.position.z, targetZ, 8.5, dt);
    const nextScale = THREE.MathUtils.damp(stage.scale.x, targetScale, 8.5, dt);
    stage.scale.setScalar(nextScale);

    const fade = THREE.MathUtils.smoothstep(contactEnter, 0.45, 0.96);

    const crtMaster = THREE.MathUtils.clamp((workEnter - 0.68) / 0.32, 0, 1);

    // Bounded inertia decay when released (elastic clamp to PAN_MAX_X / PAN_MAX_Y)
    if (!dragRef.current.active) {
      const nx = panRef.current.x + panRef.current.vx;
      const ny = panRef.current.y + panRef.current.vy;
      panRef.current.x = THREE.MathUtils.clamp(nx, -PAN_MAX_X, PAN_MAX_X);
      panRef.current.y = THREE.MathUtils.clamp(ny, -PAN_MAX_Y, PAN_MAX_Y);
      const friction = Math.pow(0.08, dt);
      panRef.current.vx = nx === panRef.current.x ? panRef.current.vx * friction : 0;
      panRef.current.vy = ny === panRef.current.y ? panRef.current.vy * friction : 0;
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

      const wx = slot.baseX + offsetX;
      const wy = slot.baseY + offsetY;
      const wz = curveZAt(wx, wy);

      mesh.position.set(wx, wy, wz);
      mat.uniforms.uTilePos.value.set(wx, wy);
      mat.uniforms.uScale.value.set(sx, sy);
      mat.uniforms.uFlash.value = flash;
      mat.uniforms.uFade.value = fade;

      const isHovered =
        localOn >= 0.9 && contactEnter <= 0.15 && hoveredSlotRef.current === i;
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
    <group ref={stageRef} visible={false} position={[0, -0.08, REST_Z]}>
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
              if (!isActive || sceneMotion.workEnter < 0.72 || sceneMotion.contactEnter > 0.15) return;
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
              if (
                !isActive ||
                sceneMotion.workEnter < 0.72 ||
                sceneMotion.contactEnter > 0.15 ||
                dragRef.current.distance >= 6
              )
                return;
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
