import { beforeEach, describe, expect, jest, test } from "@jest/globals";

const mockAuthedFetch = jest.fn<(path: string, init?: RequestInit) => Promise<Response>>();
jest.mock("@/lib/api", () => ({
  authedFetch: (...args: [string, RequestInit?]) => mockAuthedFetch(...args),
}));

import { QuotaExceededError } from "./meals";
import { estimateFood } from "./foods";

const ESTIMATE = {
  name: "Pão de queijo",
  serving_label: "unidade",
  serving_grams: 30,
  kcal_per_100g: 330,
  protein_per_100g: 5,
  carbs_per_100g: 34,
  fat_per_100g: 19,
};

const reply = (status: number, body: unknown) =>
  mockAuthedFetch.mockResolvedValue(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  mockAuthedFetch.mockReset();
});

describe("estimateFood", () => {
  test("posts the term and returns the estimate", async () => {
    reply(200, { estimate: ESTIMATE });

    await expect(estimateFood("pão de queijo")).resolves.toEqual(ESTIMATE);

    const [path, init] = mockAuthedFetch.mock.calls[0]!;
    expect(path).toBe("/foods/estimate");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ q: "pão de queijo", locale: "pt-BR" });
  });

  test("returns null when the AI does not recognize the food", async () => {
    reply(200, { estimate: null });
    await expect(estimateFood("asdfgh")).resolves.toBeNull();
  });

  test("429 becomes QuotaExceededError", async () => {
    reply(429, { error: "AI_QUOTA_EXCEEDED", kind: "llm_tokens" });
    await expect(estimateFood("pão de queijo")).rejects.toBeInstanceOf(QuotaExceededError);
  });

  test("other failures keep the status", async () => {
    reply(502, { error: "food_estimate_failed" });
    await expect(estimateFood("pão de queijo")).rejects.toMatchObject({
      message: "food_estimate_failed",
      status: 502,
    });
  });

  test("rejects a payload that breaks the macro contract", async () => {
    reply(200, { estimate: { ...ESTIMATE, kcal_per_100g: 5000 } });
    await expect(estimateFood("pão de queijo")).rejects.toThrow();
  });
});
