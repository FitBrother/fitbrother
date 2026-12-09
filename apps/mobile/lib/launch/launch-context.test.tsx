import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { act, render } from "@testing-library/react-native";
import { Text } from "react-native";
import {
  LAUNCH_MAX_MS,
  LAUNCH_SETTLE_MS,
  LaunchProvider,
  useLaunchHold,
  useLaunchSettled,
} from "./launch-context";

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

function Gate({ active }: { active: boolean }) {
  useLaunchHold(active);
  return null;
}

function Probe() {
  return <Text>{useLaunchSettled() ? "settled" : "waiting"}</Text>;
}

function setup(armed: boolean, active: boolean) {
  const tree = (a: boolean, g: boolean) => (
    <LaunchProvider armed={a}>
      <Gate active={g} />
      <Probe />
    </LaunchProvider>
  );
  const view = render(tree(armed, active));
  return { view, update: (a: boolean, g: boolean) => view.rerender(tree(a, g)) };
}

describe("LaunchProvider", () => {
  test("settles shortly after fonts are ready when nothing holds it", () => {
    const { view } = setup(true, false);
    expect(view.getByText("waiting")).toBeTruthy();
    act(() => jest.advanceTimersByTime(LAUNCH_SETTLE_MS));
    expect(view.getByText("settled")).toBeTruthy();
  });

  test("does not settle before fonts are ready", () => {
    const { view } = setup(false, false);
    act(() => jest.advanceTimersByTime(LAUNCH_MAX_MS - 1));
    expect(view.getByText("waiting")).toBeTruthy();
  });

  test("waits for a gate to release before settling", () => {
    const { view, update } = setup(true, true);
    act(() => jest.advanceTimersByTime(1000));
    expect(view.getByText("waiting")).toBeTruthy();
    update(true, false);
    act(() => jest.advanceTimersByTime(LAUNCH_SETTLE_MS));
    expect(view.getByText("settled")).toBeTruthy();
  });

  test("a gate that hands over to another within the settle window keeps it waiting", () => {
    const { view, update } = setup(true, true);
    update(true, false);
    act(() => jest.advanceTimersByTime(LAUNCH_SETTLE_MS - 10));
    update(true, true);
    act(() => jest.advanceTimersByTime(LAUNCH_SETTLE_MS));
    expect(view.getByText("waiting")).toBeTruthy();
  });

  test("gives up after the maximum time even if a gate never resolves", () => {
    const { view } = setup(true, true);
    act(() => jest.advanceTimersByTime(LAUNCH_MAX_MS));
    expect(view.getByText("settled")).toBeTruthy();
  });
});

describe("outside a provider", () => {
  test("holds are a no-op and the launch counts as settled", () => {
    const view = render(
      <>
        <Gate active />
        <Probe />
      </>,
    );
    expect(view.getByText("settled")).toBeTruthy();
  });
});
