import { describe, expect, it } from "@jest/globals";
import { LAUNCH_STEP_MS, launchStage } from "./launch-stage";

describe("launchStage", () => {
  it("opens complete, already on the first step", () => {
    expect(launchStage(0)).toEqual({
      step: 0,
      pose: "listening",
      label: "Abrindo o seu dia",
    });
  });

  it("walks listening, inspecting and counting", () => {
    expect(launchStage(LAUNCH_STEP_MS)).toMatchObject({ step: 1, pose: "inspecting" });
    expect(launchStage(LAUNCH_STEP_MS * 2)).toMatchObject({ step: 2, pose: "counting" });
  });

  it("holds on the last step while the app is still loading", () => {
    expect(launchStage(LAUNCH_STEP_MS * 30).step).toBe(2);
  });

  it("says it is refreshing on a forced reload, then follows the usual steps", () => {
    expect(launchStage(0, true)).toEqual({
      step: 0,
      pose: "listening",
      label: "Atualizando o app",
    });
    expect(launchStage(LAUNCH_STEP_MS, true).label).toBe("Buscando suas refeições");
    expect(launchStage(0, false).label).toBe("Abrindo o seu dia");
  });
});
