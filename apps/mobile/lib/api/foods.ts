import {
  FoodEstimateResponseSchema,
  FoodSearchResponseSchema,
  type FoodEstimate,
  type FoodSuggestion,
} from "@fitbrother/shared";
import { authedFetch } from "@/lib/api";
import { AI_API_TIMEOUT_MS } from "@/lib/constants";
import { QuotaExceededError } from "./meals";

type ApiError = Error & { status?: number };

async function parseOrThrow(res: Response): Promise<unknown> {
  if (res.ok) return res.json();
  if (res.status === 429) {
    const quota = (await res.json().catch(() => ({}))) as { kind?: string };
    throw new QuotaExceededError(quota.kind ?? "llm");
  }
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  const err: ApiError = new Error(body.error ?? `request_failed_${res.status}`);
  err.status = res.status;
  throw err;
}

export async function searchFoods(q: string): Promise<FoodSuggestion[]> {
  const res = await authedFetch(`/foods/search?q=${encodeURIComponent(q)}`);
  const body = await parseOrThrow(res);
  return FoodSearchResponseSchema.parse(body).suggestions;
}

export async function estimateFood(q: string): Promise<FoodEstimate | null> {
  const res = await authedFetch("/foods/estimate", {
    method: "POST",
    body: JSON.stringify({ q, locale: "pt-BR" }),
    timeoutMs: AI_API_TIMEOUT_MS,
  });
  const body = await parseOrThrow(res);
  return FoodEstimateResponseSchema.parse(body).estimate;
}
