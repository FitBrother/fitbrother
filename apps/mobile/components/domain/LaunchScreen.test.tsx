import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { LAUNCH_STEP_MS, LAUNCH_TEXT_DELAY_MS } from "@/lib/launch/launch-stage";
import { LaunchScreen } from "./LaunchScreen";

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("LaunchScreen", () => {
  test("opens as a plain Brô with no text, like the native splash", () => {
    render(<LaunchScreen ready={false} onShown={jest.fn()} onDone={jest.fn()} />);
    expect(screen.queryByText("Abrindo o seu dia")).toBeNull();
    expect(screen.queryByTestId("bro-accessory-listening")).toBeNull();
  });

  test("walks through the steps while the app is still loading", () => {
    render(<LaunchScreen ready={false} onShown={jest.fn()} onDone={jest.fn()} />);
    act(() => jest.advanceTimersByTime(LAUNCH_TEXT_DELAY_MS));
    expect(screen.getByText("Abrindo o seu dia")).toBeTruthy();
    expect(screen.getByTestId("bro-accessory-listening")).toBeTruthy();
    act(() => jest.advanceTimersByTime(LAUNCH_STEP_MS));
    expect(screen.getByText("Buscando suas refeições")).toBeTruthy();
    act(() => jest.advanceTimersByTime(LAUNCH_STEP_MS));
    expect(screen.getByText("Somando calorias e macros")).toBeTruthy();
  });

  test("tells the root once it has laid out so the native splash can go", () => {
    const onShown = jest.fn();
    render(<LaunchScreen ready={false} onShown={onShown} onDone={jest.fn()} />);
    const root = screen.getByLabelText("Abrindo o Fitbrother");
    fireEvent(root, "layout");
    fireEvent(root, "layout");
    act(() => jest.runOnlyPendingTimers());
    expect(onShown).toHaveBeenCalledTimes(1);
  });

  test("signals it is done after fading out once the app is ready", () => {
    const onDone = jest.fn();
    const { rerender } = render(<LaunchScreen ready={false} onShown={jest.fn()} onDone={onDone} />);
    expect(onDone).not.toHaveBeenCalled();
    rerender(<LaunchScreen ready onShown={jest.fn()} onDone={onDone} />);
    act(() => jest.advanceTimersByTime(200));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
