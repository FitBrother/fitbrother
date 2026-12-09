import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  assertWithinCap: vi.fn(),
  recordUsage: vi.fn(),
  estimateFood: vi.fn(),
  inserts: [] as Array<{ table: string; row: Record<string, unknown> }>,
  insertError: null as { code: string; message: string } | null,
}));

vi.mock("./ai-usage.js", () => ({
  assertWithinCap: mocks.assertWithinCap,
  recordUsage: mocks.recordUsage,
}));
vi.mock("./llm/index.js", () => ({
  getLlmProvider: () => ({ name: "gemini", estimateFood: mocks.estimateFood }),
}));
vi.mock("../lib/supabase.js", () => ({
  supabaseService: () => ({
    from: (table: string) => ({
      insert: (row: Record<string, unknown>) => {
        mocks.inserts.push({ table, row });
        return Promise.resolve({ error: table === "ai_extractions" ? mocks.insertError : null });
      },
    }),
  }),
}));

import { estimateFoodOutsideCatalog, foodEstimateHash } from "./food-estimate.js";

const ESTIMATE = {
  name: "Pão de queijo",
  serving_label: "unidade",
  serving_grams: 30,
  kcal_per_100g: 330,
  protein_per_100g: 5.1,
  carbs_per_100g: 34,
  fat_per_100g: 19,
};
const USAGE = { inputTokens: 100, outputTokens: 50, costCents: 0.004 };

function userClient(cached: unknown) {
  const maybeSingle = vi.fn().mockResolvedValue({ data: cached, error: null });
  const eq = vi.fn().mockReturnValue({ maybeSingle });
  const select = vi.fn().mockReturnValue({ eq });
  const from = vi.fn().mockReturnValue({ select });
  return { client: { from } as unknown as SupabaseClient, from, eq };
}

const base = { userId: "user-1", query: "Pão de Queijo", locale: "pt-BR" };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.inserts.length = 0;
  mocks.insertError = null;
  mocks.estimateFood.mockResolvedValue({ output: ESTIMATE, usage: USAGE });
});

describe("foodEstimateHash", () => {
  it("ignora acento, caixa e espaços extras na query", () => {
    expect(foodEstimateHash("  PÃO  de queijo ", "pt-BR")).toBe(
      foodEstimateHash("pao de queijo", "pt-BR"),
    );
  });

  it("muda com o locale", () => {
    expect(foodEstimateHash("pao", "pt-BR")).not.toBe(foodEstimateHash("pao", "en-US"));
  });
});

describe("estimateFoodOutsideCatalog", () => {
  it("cache hit: devolve o cacheado sem checar cap, sem chamar a IA e sem gravar uso", async () => {
    const { client } = userClient({ result_json: { estimate: ESTIMATE } });
    const out = await estimateFoodOutsideCatalog({ userClient: client, ...base });

    expect(out).toEqual({ estimate: ESTIMATE, cacheHit: true });
    expect(mocks.assertWithinCap).not.toHaveBeenCalled();
    expect(mocks.estimateFood).not.toHaveBeenCalled();
    expect(mocks.recordUsage).not.toHaveBeenCalled();
  });

  it("cache miss: checa o cap antes, chama a IA, grava cache e uso", async () => {
    const order: string[] = [];
    mocks.assertWithinCap.mockImplementation(async () => void order.push("cap"));
    mocks.estimateFood.mockImplementation(async () => {
      order.push("llm");
      return { output: ESTIMATE, usage: USAGE };
    });
    mocks.recordUsage.mockImplementation(async () => void order.push("record"));
    const { client } = userClient(null);

    const out = await estimateFoodOutsideCatalog({ userClient: client, ...base });

    expect(out).toEqual({ estimate: ESTIMATE, cacheHit: false });
    expect(order).toEqual(["cap", "llm", "record"]);
    expect(mocks.assertWithinCap).toHaveBeenCalledWith(client, "user-1", "llm_tokens");
    expect(mocks.estimateFood).toHaveBeenCalledWith({ query: "Pão de Queijo", locale: "pt-BR" });
    const cache = mocks.inserts.find((i) => i.table === "ai_extractions")!;
    expect(cache.row).toMatchObject({
      input_hash: foodEstimateHash("Pão de Queijo", "pt-BR"),
      result_json: { estimate: ESTIMATE },
      confidence: null,
    });
    expect(mocks.recordUsage).toHaveBeenCalledWith("user-1", {
      llmInputTokens: 100,
      llmOutputTokens: 50,
      llmCostCents: 0.004,
    });
  });

  it("guarda no cache também quando a IA diz que não é alimento", async () => {
    mocks.estimateFood.mockResolvedValue({ output: null, usage: USAGE });
    const { client } = userClient(null);

    const out = await estimateFoodOutsideCatalog({ userClient: client, ...base });

    expect(out).toEqual({ estimate: null, cacheHit: false });
    const cache = mocks.inserts.find((i) => i.table === "ai_extractions")!;
    expect(cache.row.result_json).toEqual({ estimate: null });
  });

  it("cap estourado: propaga o erro e não chama a IA", async () => {
    mocks.assertWithinCap.mockRejectedValue(new Error("AI_QUOTA_EXCEEDED"));
    const { client } = userClient(null);

    await expect(estimateFoodOutsideCatalog({ userClient: client, ...base })).rejects.toThrow(
      "AI_QUOTA_EXCEEDED",
    );
    expect(mocks.estimateFood).not.toHaveBeenCalled();
  });

  it("corrida no cache (23505) conta como sucesso", async () => {
    mocks.insertError = { code: "23505", message: "dup" };
    const { client } = userClient(null);

    await expect(estimateFoodOutsideCatalog({ userClient: client, ...base })).resolves.toEqual({
      estimate: ESTIMATE,
      cacheHit: false,
    });
  });

  it("falha real ao gravar o cache sobe como erro", async () => {
    mocks.insertError = { code: "XX000", message: "boom" };
    const { client } = userClient(null);

    await expect(estimateFoodOutsideCatalog({ userClient: client, ...base })).rejects.toThrow(
      "food_estimate_cache_insert_failed",
    );
  });
});
