import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

jest.mock("@/lib/launch/stored-session", () => ({ useHasStoredSession: jest.fn() }));
jest.mock("@/lib/launch/launch-reason", () => ({ isForcedReload: () => false }));

import { useHasStoredSession } from "@/lib/launch/stored-session";
import { LaunchHost } from "./LaunchHost";

describe("LaunchHost", () => {
  it("shows the launch screen when a session is saved", () => {
    jest.mocked(useHasStoredSession).mockReturnValue(true);
    render(<LaunchHost fontsLoaded={false} onShown={jest.fn()} />);
    expect(screen.getByLabelText("Abrindo o Fitbrother")).toBeTruthy();
  });

  it("skips the launch screen and releases the native splash without a session", () => {
    jest.mocked(useHasStoredSession).mockReturnValue(false);
    const onShown = jest.fn();
    render(<LaunchHost fontsLoaded onShown={onShown} />);
    expect(screen.queryByLabelText("Abrindo o Fitbrother")).toBeNull();
    expect(onShown).toHaveBeenCalledTimes(1);
  });

  it("waits for fonts before releasing the native splash without a session", () => {
    jest.mocked(useHasStoredSession).mockReturnValue(false);
    const onShown = jest.fn();
    render(<LaunchHost fontsLoaded={false} onShown={onShown} />);
    expect(onShown).not.toHaveBeenCalled();
  });

  it("renders nothing while the native keychain is still being read", () => {
    jest.mocked(useHasStoredSession).mockReturnValue(null);
    const onShown = jest.fn();
    render(<LaunchHost fontsLoaded onShown={onShown} />);
    expect(screen.queryByLabelText("Abrindo o Fitbrother")).toBeNull();
    expect(onShown).not.toHaveBeenCalled();
  });
});
