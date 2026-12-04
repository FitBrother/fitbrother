import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { act, render, screen } from "@testing-library/react-native";
import { PROCESSING_STEP_MS } from "@/lib/meals/processing-stage";
import { MealProcessingCard } from "./MealProcessingCard";

const NOW = new Date("2026-12-04T12:00:00Z");

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
});

afterEach(() => {
  jest.useRealTimers();
});

describe("MealProcessingCard", () => {
  test("starts on the step that matches how the meal was sent", () => {
    render(<MealProcessingCard source="app_audio" createdAt={NOW.toISOString()} />);
    expect(screen.getByText("Ouvindo o que você comeu")).toBeTruthy();
    expect(screen.getByTestId("bro-accessory-listening")).toBeTruthy();
  });

  test("advances to the next steps while the meal is still processing", () => {
    render(<MealProcessingCard source="app_text" createdAt={NOW.toISOString()} />);
    act(() => jest.advanceTimersByTime(PROCESSING_STEP_MS));
    expect(screen.getByText("Separando os itens")).toBeTruthy();
    act(() => jest.advanceTimersByTime(PROCESSING_STEP_MS));
    expect(screen.getByText("Somando calorias e macros")).toBeTruthy();
    expect(screen.getByTestId("bro-accessory-counting")).toBeTruthy();
  });

  test("resumes from the meal's age after a remount", () => {
    const createdAt = new Date(NOW.getTime() - PROCESSING_STEP_MS).toISOString();
    render(<MealProcessingCard source="app_audio" createdAt={createdAt} />);
    expect(screen.getByText("Separando os itens")).toBeTruthy();
  });

  test("announces progress to screen readers", () => {
    render(<MealProcessingCard source="app_audio" createdAt={NOW.toISOString()} />);
    expect(screen.getByLabelText("Registrando refeição: Ouvindo o que você comeu")).toBeTruthy();
  });
});
