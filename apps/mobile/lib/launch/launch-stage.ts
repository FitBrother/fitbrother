import type { BroPose } from "@/lib/meals/processing-stage";
import { PROCESSING_STEP_MS } from "@/lib/meals/processing-stage";

export const LAUNCH_STEP_MS = PROCESSING_STEP_MS;
/** Fast starts stay a plain Brô, matching the native splash image. */
export const LAUNCH_TEXT_DELAY_MS = 500;

export interface LaunchStage {
  started: boolean;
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
  if (elapsedMs < LAUNCH_TEXT_DELAY_MS)
    return { started: false, step: 0, pose: "idle", label: STEPS[0]!.label };
  const step = Math.min(2, Math.floor((elapsedMs - LAUNCH_TEXT_DELAY_MS) / LAUNCH_STEP_MS)) as
    | 0
    | 1
    | 2;
  return { started: true, step, ...STEPS[step]! };
}
