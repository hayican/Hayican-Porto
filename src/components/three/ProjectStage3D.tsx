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

function createBlueprintTexture(project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 640);
    grad.addColorStop(0, "#0A1C29");
    grad.addColorStop(1, "#102C40");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 640);

    // Technical blueprint grid
    ctx.strokeStyle = "rgba(247, 250, 252, 0.06)";
    ctx.lineWidth = 1;
    for (let x = 64; x < 1024; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 640);
      ctx.stroke();
    }
    for (let y = 64; y < 640; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Outer hairline frame
    ctx.strokeStyle = "rgba(247, 250, 252, 0.16)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 968, 584);

    // Large translucent architectural index
    ctx.fillStyle = "rgba(247, 250, 252, 0.07)";
    ctx.font = "700 220px monospace";
    ctx.fillText(project.id, 660, 240);

    // Minimal device silhouette (Web / Mobile / Fullstack)
    ctx.strokeStyle = "rgba(247, 250, 252, 0.18)";
    ctx.lineWidth = 2;
    if (project.category === "Mobile") {
      ctx.strokeRect(720, 290, 160, 270);
      ctx.strokeRect(780, 306, 40, 6);
    } else if (project.category === "Web") {
      ctx.strokeRect(580, 320, 360, 230);
      ctx.beginPath();
      ctx.moveTo(580, 354);
      ctx.lineTo(940, 354);
      ctx.stroke();
    } else {
      ctx.strokeRect(560, 330, 290, 210);
      ctx.strokeRect(870, 365, 96, 175);
    }

    // Signature #CBFF00 status dot + top metadata
    ctx.fillStyle = "#CBFF00";
    ctx.beginPath();
    ctx.arc(68, 76, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#B8CCD9";
    ctx.font = "500 22px monospace";
    ctx.fillText(`${project.id}  /  ${project.category.toUpperCase()}  ·  ${project.year}`, 92, 84);

    // Project Title
    ctx.fillStyle = "#F7FAFC";
    ctx.font = "700 54px sans-serif";
    ctx.fillText(project.title, 62, 468);

    // Role & top 3 stack tags
    ctx.fillStyle = "#B8CCD9";
    ctx.font = "400 24px sans-serif";
    ctx.fillText(project.role, 62, 514);

    ctx.fillStyle = "#6E8CA0";
    ctx.font = "500 20px monospace";
    ctx.fillText(project.stack.slice(0, 3).join("   ·   "), 62, 566);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

interface CardProps {
  project: ProjectItem;
  index: number;
  basePosition: [number, number, number];
  baseRotationY: number;
  reducedMotion: boolean;
  onSelect: (slug: string) => void;
}

function ProjectCard3D({
  project,
  index,
  basePosition,
  baseRotationY,
  reducedMotion,
  onSelect,
}: CardProps) {
  const groupRef = useRef<THREE.Group>(null);
  const borderMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const blueprintTex = useMemo(() => createBlueprintTexture(project), [project]);
  const [coverTex, setCoverTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!project.mockup.cover) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      project.mockup.cover,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setCoverTex(tex);
      },
      undefined,
      () => {
        if (active) setCoverTex(null);
      }
    );
    return () => {
      active = false;
    };
  }, [project.mockup.cover]);

  useEffect(() => {
    return () => {
      blueprintTex.dispose();
    };
  }, [blueprintTex]);

  useEffect(() => {
    return () => {
      coverTex?.dispose();
    };
  }, [coverTex]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const speed = reducedMotion ? 14 : 6.5;

    const targetZ = basePosition[2] + (hovered ? 0.28 : 0);
    const targetY = basePosition[1] + (hovered ? 0.06 : 0);
    const targetRotY = baseRotationY + (hovered && !reducedMotion ? sceneMotion.pointerX * 0.12 : 0);
    const targetRotX = hovered && !reducedMotion ? -sceneMotion.pointerY * 0.08 : 0;

    group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, speed, dt);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, speed, dt);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, speed, dt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, speed, dt);

    if (borderMatRef.current) {
      borderMatRef.current.opacity = THREE.MathUtils.damp(
        borderMatRef.current.opacity,
        hovered ? 0.95 : 0.16,
        speed,
        dt
      );
      borderMatRef.current.color.lerp(
        hovered ? new THREE.Color("#CBFF00") : new THREE.Color("#F7FAFC"),
        Math.min(1, dt * 10)
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={basePosition}
      rotation={[0, baseRotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setSceneUIState({ hoveredProjectIndex: index });
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        setSceneUIState({ hoveredProjectIndex: null });
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onSelect(project.slug);
      }}
    >
      {/* Crisp highlight frame */}
      <mesh position={[0, 0, -0.015]}>
        <planeGeometry args={[1.66, 1.05]} />
        <meshBasicMaterial ref={borderMatRef} color="#F7FAFC" transparent opacity={0.16} />
      </mesh>
      {/* Card face */}
      <mesh>
        <planeGeometry args={[1.62, 1.01]} />
        <meshStandardMaterial
          map={coverTex ?? blueprintTex}
          roughness={0.32}
          metalness={0.18}
        />
      </mesh>
    </group>
  );
}

const CARD_LAYOUT: Array<{ pos: [number, number, number]; rotY: number }> = [
  { pos: [-1.88, 0.56, -0.18], rotY: 0.18 },
  { pos: [0.0, 0.62, 0.04], rotY: 0.0 },
  { pos: [1.88, 0.56, -0.18], rotY: -0.18 },
  { pos: [-1.88, -0.62, -0.18], rotY: 0.18 },
  { pos: [0.0, -0.56, 0.04], rotY: 0.0 },
  { pos: [1.88, -0.62, -0.18], rotY: -0.18 },
];

export function ProjectStage3D() {
  const router = useRouter();
  const stageRef = useRef<THREE.Group>(null);
  const ui = useSyncExternalStore(subscribeSceneUI, getSceneUIState, getSceneUIState);
  const width = useThree((s) => s.size.width);

  const isActive =
    ui.activeRoute === "home" &&
    ui.activeSection === "work" &&
    ui.workViewMode === "3d" &&
    width >= 768;

  useEffect(() => {
    if (!isActive) {
      document.body.style.cursor = "auto";
      setSceneUIState({ hoveredProjectIndex: null });
    }
  }, [isActive]);

  useFrame((_, delta) => {
    const stage = stageRef.current;
    if (!stage) return;
    const dt = Math.min(delta, 0.05);
    const speed = ui.reducedMotion ? 12 : 5.0;

    const targetZ = isActive ? -0.55 : -4.2;
    const targetScale = isActive ? 1.0 : 0.72;
    const targetRotY = isActive && !ui.reducedMotion ? sceneMotion.pointerX * 0.06 : 0;
    const targetRotX = isActive && !ui.reducedMotion ? -sceneMotion.pointerY * 0.04 : 0;

    stage.position.z = THREE.MathUtils.damp(stage.position.z, targetZ, speed, dt);
    stage.rotation.y = THREE.MathUtils.damp(stage.rotation.y, targetRotY, speed, dt);
    stage.rotation.x = THREE.MathUtils.damp(stage.rotation.x, targetRotX, speed, dt);

    const nextScale = THREE.MathUtils.damp(stage.scale.x, targetScale, speed, dt);
    stage.scale.setScalar(nextScale);
    stage.visible = isActive || nextScale > 0.75;
  });

  if (!isActive) return null;

  return (
    <group ref={stageRef} position={[0, 0, -2.5]} scale={0.75}>
      {projects.map((project, index) => {
        const slot = CARD_LAYOUT[index] ?? { pos: [0, 0, 0] as [number, number, number], rotY: 0 };
        return (
          <ProjectCard3D
            key={project.slug}
            project={project}
            index={index}
            basePosition={slot.pos}
            baseRotationY={slot.rotY}
            reducedMotion={ui.reducedMotion}
            onSelect={(slug) => router.push(`/work/${slug}`)}
          />
        );
      })}
    </group>
  );
}
