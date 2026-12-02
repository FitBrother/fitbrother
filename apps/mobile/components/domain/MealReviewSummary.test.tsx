import { describe, expect, test } from "@jest/globals";
import { render } from "@testing-library/react-native";
import type { MealResponse } from "@fitbrother/shared";
import { MealReviewSummary } from "./MealReviewSummary";

const item = (id: string) => ({
  id,
  food_id: null,
  description: `item ${id}`,
  quantity: 100,
  unit: "g" as const,
  kcal: 100,
  protein_g: 1,
  carbs_g: 1,
  fat_g: 1,
  density_assumed: false,
});

const meal = (over: Partial<MealResponse> = {}) =>
  ({
    raw_input: "arroz, feijão e um bife",
    meal_type: "lunch",
    consumed_at: new Date(2026, 11, 1, 12, 40).toISOString(),
    items: [item("1"), item("2"), item("3")],
    ...over,
  }) as MealResponse;

describe("MealReviewSummary", () => {
  test("mostra o que foi dito, tipo/horário e a contagem de itens", () => {
    const { getByText } = render(<MealReviewSummary meal={meal()} impact={null} />);
    expect(getByText("Você disse")).toBeTruthy();
    expect(getByText("“arroz, feijão e um bife”")).toBeTruthy();
    expect(getByText("Almoço · 12:40")).toBeTruthy();
    expect(getByText("3 itens identificados")).toBeTruthy();
  });

  test("sem raw_input não mostra 'Você disse'", () => {
    const { queryByText } = render(
      <MealReviewSummary meal={meal({ raw_input: null })} impact={null} />,
    );
    expect(queryByText("Você disse")).toBeNull();
  });

  test("singular com um item", () => {
    const { getByText } = render(
      <MealReviewSummary meal={meal({ items: [item("1")] })} impact={null} />,
    );
    expect(getByText("1 item identificado")).toBeTruthy();
  });

  test("impacto no dia: percentual e restante, ou excesso", () => {
    const { getByText, rerender } = render(
      <MealReviewSummary meal={meal()} impact={{ percentOfGoal: 32, remainingKcal: 800 }} />,
    );
    expect(getByText("32% da sua meta de hoje · restam 800 kcal")).toBeTruthy();
    rerender(
      <MealReviewSummary meal={meal()} impact={{ percentOfGoal: 25, remainingKcal: -300 }} />,
    );
    expect(getByText("25% da sua meta de hoje · passa 300 kcal da meta")).toBeTruthy();
  });
});
