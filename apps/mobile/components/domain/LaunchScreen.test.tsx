import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { isForcedReload } from "@/lib/launch/launch-reason";
import { LAUNCH_STEP_MS } from "@/lib/launch/launch-stage";

jest.mock("@/lib/launch/launch-reason", () => ({ isForcedReload: jest.fn(() => false) }));
import { LaunchScreen } from "./LaunchScreen";

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("LaunchScreen", () => {
  test("opens complete: Brô, label, bars and logo from the first frame", () => {
    render(<LaunchScreen ready={false} onShown={jest.fn()} onDone={jest.fn()} />);
    expect(screen.getByText("Abrindo o seu dia")).toBeTruthy();
    expect(screen.getByTestId("bro-accessory-listening")).toBeTruthy();
    expect(screen.getByLabelText("Fitbrother")).toBeTruthy();
  });

  test("says it is refreshing when the page was reloaded", () => {
    jest.mocked(isForcedReload).mockReturnValueOnce(true);
    render(<LaunchScreen ready={false} onShown={jest.fn()} onDone={jest.fn()} />);
    expect(screen.getByText("Atualizando o app")).toBeTruthy();
    expect(screen.queryByText("Abrindo o seu dia")).toBeNull();
  });

  test("walks through the steps while the app is still loading", () => {
    render(<LaunchScreen ready={false} onShown={jest.fn()} onDone={jest.fn()} />);
    act(() => jest.advanceTimersByTime(LAUNCH_STEP_MS));
    expect(screen.getByText("Buscando suas refeições")).toBeTruthy();
    act(() => jest.advanceTimersByTime(LAUNCH_STEP_MS));
    expect(screen.getByText("Somando calorias e macros")).toBeTruthy();
  });

  test("waits for the logo before telling the root it can reveal the screen", () => {
    const onShown = jest.fn();
    render(<LaunchScreen ready={false} onShown={onShown} onDone={jest.fn()} />);
    fireEvent(screen.getByLabelText("Abrindo o Fitbrother"), "layout");
    act(() => jest.advanceTimersByTime(50));
    expect(onShown).not.toHaveBeenCalled();
    fireEvent(screen.getByLabelText("Fitbrother"), "load");
    act(() => jest.advanceTimersByTime(50));
    expect(onShown).toHaveBeenCalledTimes(1);
  });

  test("reveals anyway if the logo never loads", () => {
    const onShown = jest.fn();
    render(<LaunchScreen ready={false} onShown={onShown} onDone={jest.fn()} />);
    fireEvent(screen.getByLabelText("Abrindo o Fitbrother"), "layout");
    act(() => jest.advanceTimersByTime(700));
    act(() => jest.advanceTimersByTime(50));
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
