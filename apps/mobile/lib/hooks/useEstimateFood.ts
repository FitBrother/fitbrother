import { useCallback, useEffect, useRef, useState } from "react";
import type { FoodEstimate } from "@fitbrother/shared";
import { estimateFood } from "@/lib/api/foods";
import { QuotaExceededError } from "@/lib/api/meals";

export type EstimateState = "idle" | "pending" | "unrecognized" | "quota" | "error";

export function useEstimateFood() {
  const [state, setState] = useState<EstimateState>("idle");
  const current = useRef(0);

  useEffect(
    () => () => {
      current.current += 1;
    },
    [],
  );

  const reset = useCallback(() => {
    current.current += 1;
    setState("idle");
  }, []);

  // Resolves with the estimate only if this call is still the latest one (not reset or superseded).
  const run = useCallback(async (term: string): Promise<FoodEstimate | null> => {
    const id = ++current.current;
    setState("pending");
    try {
      const estimate = await estimateFood(term);
      if (id !== current.current) return null;
      setState(estimate ? "idle" : "unrecognized");
      return estimate;
    } catch (err) {
      if (id !== current.current) return null;
      setState(err instanceof QuotaExceededError ? "quota" : "error");
      return null;
    }
  }, []);

  return { state, run, reset };
}
