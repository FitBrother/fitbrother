import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { renderHook, waitFor } from "@testing-library/react-native";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

jest.mock("@/lib/supabase", () => ({ AUTH_STORAGE_KEY: "sb-test-auth-token" }));
jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn() }));

import { readStoredSessionSync, useHasStoredSession } from "./stored-session";

function installLocalStorage() {
  const data = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return data.size;
      },
      key: (i: number) => [...data.keys()][i] ?? null,
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      clear: () => data.clear(),
    },
  });
}

beforeEach(installLocalStorage);

afterEach(() => {
  Reflect.deleteProperty(window, "localStorage");
  jest.restoreAllMocks();
});

describe("readStoredSessionSync", () => {
  it("is unknown on native, where the keychain is async", () => {
    expect(readStoredSessionSync()).toBeNull();
  });

  it("is true on web when a supabase session is saved", () => {
    jest.replaceProperty(Platform, "OS", "web");
    window.localStorage.setItem("sb-abc-auth-token", '{"access_token":"x"}');
    expect(readStoredSessionSync()).toBe(true);
  });

  it("is false on web without a session, ignoring unrelated keys", () => {
    jest.replaceProperty(Platform, "OS", "web");
    window.localStorage.setItem("fitbrother.theme", "dark");
    window.localStorage.setItem("sb-abc-auth-token-code-verifier", "x");
    expect(readStoredSessionSync()).toBe(false);
  });
});

describe("useHasStoredSession", () => {
  it("answers on the first render on web", () => {
    jest.replaceProperty(Platform, "OS", "web");
    window.localStorage.setItem("sb-abc-auth-token", "{}");
    const { result } = renderHook(() => useHasStoredSession());
    expect(result.current).toBe(true);
  });

  it("reads the keychain on native and reports the saved session", async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce('{"access_token":"x"}');
    const { result } = renderHook(() => useHasStoredSession());
    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toBe(true));
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith("sb-test-auth-token");
  });

  it("reports no session on native when the keychain is empty or fails", async () => {
    jest.mocked(SecureStore.getItemAsync).mockRejectedValueOnce(new Error("keychain"));
    const { result } = renderHook(() => useHasStoredSession());
    await waitFor(() => expect(result.current).toBe(false));
  });
});
