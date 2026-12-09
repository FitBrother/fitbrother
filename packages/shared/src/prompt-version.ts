/**
 * Bump this to invalidate every entry in the `ai_extractions` cache.
 * The hash key in that table is `sha256(text + LLM_PROMPT_VERSION + locale)`,
 * so any prompt or schema change requires bumping this constant.
 */
// v2 (M8.1): extração passa a retornar `feedback` (frase curta da IA).
// v3: feedback concorda o gênero com `tratamento` do CoachContext.
export const LLM_PROMPT_VERSION = "v3";

// M8.2: entra no source_hash dos insights. Bumpar força regeneração.
// v2 (M18): prompt de insight passa a incluir CoachContext.
// v3: análise concorda o gênero com `tratamento`.
export const INSIGHT_PROMPT_VERSION = "v3";

// Entra no hash do cache de estimativa de alimento fora da TACO. Bumpar invalida só ele.
export const FOOD_ESTIMATE_PROMPT_VERSION = "v1";
