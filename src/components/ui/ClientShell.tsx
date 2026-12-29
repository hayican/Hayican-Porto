"use client";

import dynamic from "next/dynamic";
import { Preloader } from "./Preloader";
import { TopHud } from "./TopHud";
import { BottomNav } from "./BottomNav";

const SceneCanvas = dynamic(
  () => import("@/components/three/SceneCanvas"),
  { ssr: false },
);

export function ClientShell() {
  return (
    <>
      <SceneCanvas />
      <Preloader />
      <TopHud />
      <BottomNav />
    </>
  );
}
