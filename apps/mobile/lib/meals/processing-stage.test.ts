import { describe, expect, it } from "@jest/globals";
import { PROCESSING_STEP_MS, processingStage } from "./processing-stage";

describe("processingStage", () => {
  it("opens with a first step that matches how the meal was sent", () => {
    expect(processingStage(0, "app_audio")).toEqual({
      step: 0,
      pose: "listening",
      label: "Ouvindo o que você comeu",
    });
    expect(processingStage(0, "app_text").label).toBe("Lendo o que você escreveu");
    expect(processingStage(0, "app_photo").label).toBe("Olhando a sua foto");
    expect(processingStage(0, "app_barcode").label).toBe("Lendo o código de barras");
  });

  it("moves to splitting the items, then to adding up macros", () => {
    expect(processingStage(PROCESSING_STEP_MS, "app_audio")).toEqual({
      step: 1,
      pose: "inspecting",
      label: "Separando os itens",
    });
    expect(processingStage(PROCESSING_STEP_MS * 2, "app_text")).toEqual({
      step: 2,
      pose: "counting",
      label: "Somando calorias e macros",
    });
  });

  it("holds on the last step while the server is still working", () => {
    expect(processingStage(PROCESSING_STEP_MS * 20, "app_audio").step).toBe(2);
  });

  it("treats clock skew and unknown sources gracefully", () => {
    expect(processingStage(-5000, "app_audio").step).toBe(0);
    expect(processingStage(0, "whatsapp").label).toBe("Lendo o que você escreveu");
  });
});
