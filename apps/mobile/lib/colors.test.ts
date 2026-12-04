import { afterEach, describe, expect, it } from "@jest/globals";
import { applyScheme, colors } from "./colors";

afterEach(() => applyScheme("light"));

describe("colors", () => {
  it("starts on the light palette", () => {
    expect(colors.surface).toBe("#FFFFFF");
    expect(colors.neutral[800]).toBe("#1E293B");
  });

  it("swaps every token in place when the scheme changes", () => {
    const neutral = colors.neutral;
    applyScheme("dark");
    expect(colors.surface).toBe("#191919");
    expect(colors.neutral[800]).toBe("#EDEDED");
    expect(colors.neutral).toBe(neutral);
    applyScheme("light");
    expect(colors.neutral[800]).toBe("#1E293B");
  });
});
