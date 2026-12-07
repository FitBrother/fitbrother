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

const RELOAD_FIRST_LABEL = "Atualizando o app";

/** A forced reload says it is refreshing; the data steps after it are the same as a cold start. */
export function launchStage(elapsedMs: number, reload = false): LaunchStage {
  const step = Math.min(2, Math.floor(elapsedMs / LAUNCH_STEP_MS)) as 0 | 1 | 2;
  const label = reload && step === 0 ? RELOAD_FIRST_LABEL : STEPS[step]!.label;
  return { step, pose: STEPS[step]!.pose, label };
}
