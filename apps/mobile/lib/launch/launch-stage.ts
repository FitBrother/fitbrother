import type { BroPose } from "@/lib/meals/processing-stage";
import { PROCESSING_STEP_MS } from "@/lib/meals/processing-stage";

export const LAUNCH_STEP_MS = PROCESSING_STEP_MS;

export interface LaunchStage {
  step: 0 | 1 | 2;
  pose: BroPose;
  label: string;
}

const STEPS: Pick<LaunchStage, "pose" | "label">[] = [
  { pose: "listening", label: "Abrindo o seu dia" },
  { pose: "inspecting", label: "Buscando suas refeições" },
  { pose: "counting", label: "Somando calorias e macros" },
];

export function launchStage(elapsedMs: number): LaunchStage {
  const step = Math.min(2, Math.floor(elapsedMs / LAUNCH_STEP_MS)) as 0 | 1 | 2;
  return { step, ...STEPS[step]! };
}
