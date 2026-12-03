import { describe, expect, test } from "@jest/globals";
import type { SubscriptionResponse } from "@fitbrother/shared";
import { needsPaywall } from "./billing-gate";

const sub = (plan: "free" | "pro", status: string) =>
  ({ plan, status, current_period_end: null }) as unknown as SubscriptionResponse;

describe("needsPaywall", () => {
  test("carregando → false", () => expect(needsPaywall(undefined, true)).toBe(false));
  test("free → true", () => expect(needsPaywall(sub("free", "canceled"), false)).toBe(true));
  test("sem linha de assinatura → true", () => expect(needsPaywall(undefined, false)).toBe(true));
  test("pro trialing → false", () =>
    expect(needsPaywall(sub("pro", "trialing"), false)).toBe(false));
  test("pro past_due → false", () =>
    expect(needsPaywall(sub("pro", "past_due"), false)).toBe(false));
});
