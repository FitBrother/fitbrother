import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ estimate: vi.fn() }));

vi.mock("../lib/auth.js", () => ({
  authRequired: async (req: { user?: unknown }) => {
    req.user = { id: "user-1", email: null, accessToken: "token" };
  },
  supabaseForRequest: () => ({ fake: "client" }),
}));
vi.mock("../services/food-estimate.js", () => ({ estimateFoodOutsideCatalog: mocks.estimate }));
vi.mock("../services/food-search.js", () => ({ searchFoods: async () => [] }));

import { AiQuotaExceededError } from "../services/ai-usage.js";
import { foodsRoutes } from "./foods.js";

const ESTIMATE = {
  name: "Pão de queijo",
  serving_label: "unidade",
  serving_grams: 30,
  kcal_per_100g: 330,
  protein_per_100g: 5.1,
  carbs_per_100g: 34,
  fat_per_100g: 19,
};

async function post(payload: unknown) {
  const app = Fastify();
  await app.register(foodsRoutes);
  return app.inject({ method: "POST", url: "/foods/estimate", payload: payload as object });
}

beforeEach(() => {
  mocks.estimate.mockReset();
});

describe("POST /foods/estimate", () => {
  it("devolve a estimativa e repassa user, query e locale ao serviço", async () => {
    mocks.estimate.mockResolvedValue({ estimate: ESTIMATE, cacheHit: false });

    const res = await post({ q: "  pão de queijo " });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ estimate: ESTIMATE });
    expect(mocks.estimate).toHaveBeenCalledWith({
      userClient: { fake: "client" },
      userId: "user-1",
      query: "pão de queijo",
      locale: "pt-BR",
    });
  });

  it("devolve estimate null quando a IA não reconhece o alimento", async () => {
    mocks.estimate.mockResolvedValue({ estimate: null, cacheHit: true });

    const res = await post({ q: "asdfgh" });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ estimate: null });
  });

  it.each([{}, { q: "a" }, { q: "x".repeat(61) }])("400 para corpo inválido %j", async (body) => {
    const res = await post(body);
    expect(res.statusCode).toBe(400);
    expect(mocks.estimate).not.toHaveBeenCalled();
  });

  it("429 AI_QUOTA_EXCEEDED quando o cap do dia estoura", async () => {
    mocks.estimate.mockRejectedValue(new AiQuotaExceededError("llm_tokens"));

    const res = await post({ q: "pão de queijo" });

    expect(res.statusCode).toBe(429);
    expect(res.json()).toEqual({ error: "AI_QUOTA_EXCEEDED", kind: "llm_tokens" });
  });

  it("502 food_estimate_failed quando o provider falha, sem vazar o erro", async () => {
    mocks.estimate.mockRejectedValue(
      Object.assign(new Error("gemini 401 secret"), { status: 401 }),
    );

    const res = await post({ q: "pão de queijo" });

    expect(res.statusCode).toBe(502);
    expect(res.json()).toEqual({ error: "food_estimate_failed" });
  });
});
