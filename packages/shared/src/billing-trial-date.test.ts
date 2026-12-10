import { describe, expect, it } from "vitest";
import { firstChargeLabel } from "./billing/index.js";

describe("firstChargeLabel", () => {
  it("adds the trial days and formats day and month", () => {
    expect(firstChargeLabel(new Date(2026, 11, 9))).toBe("16 dez");
  });

  it("rolls over the month and the year", () => {
    expect(firstChargeLabel(new Date(2026, 11, 28))).toBe("4 jan");
  });

  it("accepts a custom number of days", () => {
    expect(firstChargeLabel(new Date(2026, 0, 1), 14)).toBe("15 jan");
  });
});
