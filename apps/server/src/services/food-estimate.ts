import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  FOOD_ESTIMATE_PROMPT_VERSION,
  FoodEstimateResponseSchema,
  type FoodEstimate,
} from "@fitbrother/shared";
import { supabaseService } from "../lib/supabase.js";
import { assertWithinCap, recordUsage } from "./ai-usage.js";
import { normalizeFoodQuery } from "./food-search.js";
import { getLlmProvider } from "./llm/index.js";

export type FoodEstimateResult = { estimate: FoodEstimate | null; cacheHit: boolean };

// Namespaced so it never collides with meal-extraction hashes in the shared ai_extractions table.
export function foodEstimateHash(query: string, locale: string): string {
  return createHash("sha256")
    .update(
      `food_estimate\x00${normalizeFoodQuery(query)}\x00${FOOD_ESTIMATE_PROMPT_VERSION}\x00${locale}`,
    )
    .digest("hex");
}

export async function estimateFoodOutsideCatalog(params: {
  userClient: SupabaseClient;
  userId: string;
  query: string;
  locale: string;
}): Promise<FoodEstimateResult> {
  const { userClient, userId, query, locale } = params;
  const inputHash = foodEstimateHash(query, locale);

  const { data: cached, error: lookupErr } = await userClient
    .from("ai_extractions")
    .select("result_json")
    .eq("input_hash", inputHash)
    .maybeSingle();
  if (lookupErr) throw new Error(`food_estimate_cache_lookup_failed: ${lookupErr.message}`);

  if (cached) {
    const parsed = FoodEstimateResponseSchema.parse(cached.result_json);
    return { estimate: parsed.estimate, cacheHit: true };
  }

  await assertWithinCap(userClient, userId, "llm_tokens");

  const provider = getLlmProvider();
  const { output, usage } = await provider.estimateFood({ query, locale });

  const svc = supabaseService();
  const { error: insertErr } = await svc.from("ai_extractions").insert({
    input_hash: inputHash,
    result_json: { estimate: output },
    model: provider.name === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini",
    prompt_version: FOOD_ESTIMATE_PROMPT_VERSION,
    tokens_input: usage.inputTokens,
    tokens_output: usage.outputTokens,
    cost_cents: usage.costCents,
    confidence: null,
  });
  // Concurrent request already stored the same hash: we have the data we need.
  if (insertErr && insertErr.code !== "23505") {
    throw new Error(`food_estimate_cache_insert_failed: ${insertErr.message}`);
  }

  await svc.from("ai_extraction_hits").insert({
    user_id: userId,
    input_hash: inputHash,
    was_cache_hit: false,
  });

  await recordUsage(userId, {
    llmInputTokens: usage.inputTokens,
    llmOutputTokens: usage.outputTokens,
    llmCostCents: usage.costCents,
  });

  return { estimate: output, cacheHit: false };
}
