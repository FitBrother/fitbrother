import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { FoodEstimateRequestSchema } from "@fitbrother/shared";
import { authRequired, supabaseForRequest } from "../lib/auth.js";
import { internalError } from "../lib/errors.js";
import { AiQuotaExceededError } from "../services/ai-usage.js";
import { estimateFoodOutsideCatalog } from "../services/food-estimate.js";
import { searchFoods } from "../services/food-search.js";

const searchQuerySchema = z.object({
  q: z.string().trim().max(60).optional(),
});

export async function foodsRoutes(app: FastifyInstance) {
  app.get("/foods/search", { preHandler: [authRequired] }, async (req, reply) => {
    const parsed = searchQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? "bad_query" });
    }

    try {
      const suggestions = await searchFoods(supabaseForRequest(req), parsed.data.q ?? "");
      return reply.send({ suggestions });
    } catch (err) {
      return internalError(reply, req.log, err, { where: "foods_search" });
    }
  });

  app.post("/foods/estimate", { preHandler: [authRequired] }, async (req, reply) => {
    const parsed = FoodEstimateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? "bad_body" });
    }

    try {
      const { estimate } = await estimateFoodOutsideCatalog({
        userClient: supabaseForRequest(req),
        userId: req.user!.id,
        query: parsed.data.q,
        locale: parsed.data.locale,
      });
      return reply.send({ estimate });
    } catch (err) {
      if (err instanceof AiQuotaExceededError) {
        return reply.code(429).send({ error: err.code, kind: err.kind });
      }
      // Never re-emit upstream status codes: the client treats 401 as "session expired".
      req.log.error({ err }, "food_estimate_failed");
      return reply.code(502).send({ error: "food_estimate_failed" });
    }
  });
}
