import { describe, expect, jest, test } from "@jest/globals";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";

let resolveUpload: (value: { path: string }) => void = () => {};
const mockUpload = jest.fn(
  (_params: unknown) =>
    new Promise<{ path: string }>((resolve) => {
      resolveUpload = resolve;
    }),
);
const mockCreate = jest.fn(async (args: { client_meal_id: string }) => ({
  meal: { id: args.client_meal_id, items: [] },
  cache_hit: false,
  already_existed: false,
}));

jest.mock("@/lib/supabase", () => ({ supabase: {} }));
jest.mock("@/lib/api/me", () => ({}));
jest.mock("@/lib/storage", () => ({
  uploadMealPhoto: (p: unknown) => mockUpload(p as never),
}));
jest.mock("@/lib/api/meals", () => ({
  createMealPhoto: (p: unknown) => mockCreate(p as never),
}));

import { mealsForDayKey } from "./useMealsForDay";
import { useCreateMealPhoto } from "./useCreateMealPhoto";
import type { OptimisticMeal } from "./useCreateMealText";

const DAY = "2026-12-07";

function setup() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => useCreateMealPhoto(), { wrapper });
  return { client, ...hook };
}

describe("useCreateMealPhoto", () => {
  test("shows the processing meal before the photo finishes uploading", async () => {
    const { client, result } = setup();
    act(() => {
      result.current.mutate({
        client_meal_id: "m1",
        user_id: "u1",
        file_uri: "blob:photo",
        locale: "pt-BR",
        day: DAY,
      });
    });

    await waitFor(() => {
      const meals = client.getQueryData<OptimisticMeal[]>(mealsForDayKey(DAY));
      expect(meals?.[0]).toMatchObject({ id: "m1", __status: "processing", source: "app_photo" });
    });
    expect(mockCreate).not.toHaveBeenCalled();

    await act(async () => resolveUpload({ path: "u1/m1.jpg" }));
    await waitFor(() =>
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({ client_meal_id: "m1", image_path: "u1/m1.jpg" }),
      ),
    );
    expect(mockUpload).toHaveBeenCalledWith({ userId: "u1", mealId: "m1", fileUri: "blob:photo" });
  });
});
