import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { act, renderHook } from "@testing-library/react-native";
import type { FoodEstimate } from "@fitbrother/shared";

jest.mock("@/lib/api", () => ({ authedFetch: jest.fn() }));
jest.mock("@/lib/api/foods", () => ({ estimateFood: jest.fn() }));

import { estimateFood } from "@/lib/api/foods";
import { QuotaExceededError } from "@/lib/api/meals";
import { useEstimateFood } from "./useEstimateFood";

const ESTIMATE: FoodEstimate = {
  name: "Pão de queijo",
  serving_label: "unidade",
  serving_grams: 30,
  kcal_per_100g: 330,
  protein_per_100g: 5,
  carbs_per_100g: 34,
  fat_per_100g: 19,
};

const api = jest.mocked(estimateFood);

beforeEach(() => {
  api.mockReset();
});

describe("useEstimateFood", () => {
  test("starts idle", () => {
    const { result } = renderHook(() => useEstimateFood());
    expect(result.current.state).toBe("idle");
  });

  test("pending while the request runs, then idle again with the estimate returned", async () => {
    let resolve!: (e: FoodEstimate | null) => void;
    api.mockReturnValue(new Promise((r) => (resolve = r)));
    const { result } = renderHook(() => useEstimateFood());

    let promise!: Promise<FoodEstimate | null>;
    act(() => {
      promise = result.current.run("pão de queijo");
    });
    expect(result.current.state).toBe("pending");

    await act(async () => {
      resolve(ESTIMATE);
      await promise;
    });
    expect(await promise).toEqual(ESTIMATE);
    expect(result.current.state).toBe("idle");
  });

  test("unrecognized food", async () => {
    api.mockResolvedValue(null);
    const { result } = renderHook(() => useEstimateFood());
    await act(async () => {
      await result.current.run("asdfgh");
    });
    expect(result.current.state).toBe("unrecognized");
  });

  test("quota exceeded", async () => {
    api.mockRejectedValue(new QuotaExceededError("llm_tokens"));
    const { result } = renderHook(() => useEstimateFood());
    await act(async () => {
      await result.current.run("pão de queijo");
    });
    expect(result.current.state).toBe("quota");
  });

  test("any other failure is a generic error", async () => {
    api.mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useEstimateFood());
    await act(async () => {
      await result.current.run("pão de queijo");
    });
    expect(result.current.state).toBe("error");
  });

  test("reset drops a stale answer so it never lands on a newer term", async () => {
    let resolve!: (e: FoodEstimate | null) => void;
    api.mockReturnValue(new Promise((r) => (resolve = r)));
    const { result } = renderHook(() => useEstimateFood());

    let promise!: Promise<FoodEstimate | null>;
    act(() => {
      promise = result.current.run("pão de queijo");
    });
    act(() => result.current.reset());
    expect(result.current.state).toBe("idle");

    await act(async () => {
      resolve(ESTIMATE);
      await promise;
    });
    expect(await promise).toBeNull();
    expect(result.current.state).toBe("idle");
  });
});
