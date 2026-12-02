import { describe, expect, test } from "@jest/globals";
import { dayImpact } from "./day-impact";

describe("dayImpact", () => {
  test("percentual da meta e quanto sobra", () => {
    expect(dayImpact(640, 1200, 2000)).toEqual({ percentOfGoal: 32, remainingKcal: 800 });
  });
  test("passou da meta → restante negativo", () => {
    expect(dayImpact(500, 2300, 2000)?.remainingKcal).toBe(-300);
  });
  test("sem meta → null", () => {
    expect(dayImpact(500, 500, null)).toBeNull();
    expect(dayImpact(500, 500, 0)).toBeNull();
  });
});
