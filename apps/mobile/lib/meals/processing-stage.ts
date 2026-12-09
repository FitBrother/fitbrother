export type BroPose = "idle" | "listening" | "inspecting" | "counting" | "crowned" | "celebrating";

export interface ProcessingStage {
  step: 0 | 1 | 2;
  pose: BroPose;
  label: string;
}

/** How long each step stays on screen; the server reply usually lands mid-way. */
export const PROCESSING_STEP_MS = 1800;

const FIRST_STEP: Record<string, Omit<ProcessingStage, "step">> = {
  app_audio: { pose: "listening", label: "Ouvindo o que você comeu" },
  app_photo: { pose: "inspecting", label: "Olhando a sua foto" },
  app_barcode: { pose: "inspecting", label: "Lendo o código de barras" },
  app_text: { pose: "inspecting", label: "Lendo o que você escreveu" },
};

export function processingStage(elapsedMs: number, source: string): ProcessingStage {
  const step = Math.min(2, Math.max(0, Math.floor(elapsedMs / PROCESSING_STEP_MS))) as 0 | 1 | 2;
  if (step === 0) return { step, ...(FIRST_STEP[source] ?? FIRST_STEP.app_text!) };
  if (step === 1) return { step, pose: "inspecting", label: "Separando os itens" };
  return { step, pose: "counting", label: "Somando calorias e macros" };
}
