import { describe, expect, test } from "@jest/globals";
import { dayImpact } from "./day-impact";

describe("dayImpact", () => {
  // O resumo do dia não conta refeição em revisão (FEATURES §3.3), então o
  // restante soma a refeição por cima dele: é o dia se ela for confirmada.
  test("percentual da meta e quanto sobra depois de confirmar", () => {
    expect(dayImpact(640, 560, 2000)).toEqual({ percentOfGoal: 32, remainingKcal: 800 });
  });
  test("passou da meta → restante negativo", () => {
    expect(dayImpact(500, 1800, 2000)?.remainingKcal).toBe(-300);
  });
  test("sem meta → null", () => {
    expect(dayImpact(500, 500, null)).toBeNull();
    expect(dayImpact(500, 500, 0)).toBeNull();
  });
});
