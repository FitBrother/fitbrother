import { describe, expect, it } from "@jest/globals";
import { LAUNCH_STEP_MS, LAUNCH_TEXT_DELAY_MS, launchStage } from "./launch-stage";

describe("launchStage", () => {
  it("stays a plain Brô until the text delay passes", () => {
    expect(launchStage(0)).toMatchObject({ started: false, pose: "idle" });
    expect(launchStage(LAUNCH_TEXT_DELAY_MS - 1).started).toBe(false);
  });

  it("walks listening, inspecting and counting", () => {
    expect(launchStage(LAUNCH_TEXT_DELAY_MS)).toEqual({
      started: true,
      step: 0,
      pose: "listening",
      label: "Abrindo o seu dia",
    });
    expect(launchStage(LAUNCH_TEXT_DELAY_MS + LAUNCH_STEP_MS)).toMatchObject({
      step: 1,
      pose: "inspecting",
    });
    expect(launchStage(LAUNCH_TEXT_DELAY_MS + LAUNCH_STEP_MS * 2)).toMatchObject({
      step: 2,
      pose: "counting",
    });
  });

  it("holds on the last step while the app is still loading", () => {
    expect(launchStage(LAUNCH_TEXT_DELAY_MS + LAUNCH_STEP_MS * 30).step).toBe(2);
  });
});
