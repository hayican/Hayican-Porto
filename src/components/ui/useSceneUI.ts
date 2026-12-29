"use client";

import { useSyncExternalStore } from "react";
import {
  getSceneUIState,
  subscribeSceneUI,
  type SceneUIState,
} from "@/lib/sceneState";

export function useSceneUI(): SceneUIState {
  return useSyncExternalStore(
    subscribeSceneUI,
    getSceneUIState,
    getSceneUIState,
  );
}
