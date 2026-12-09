import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { Platform } from "react-native";
import { isForcedReload } from "./launch-reason";

function mockNavigation(type: string | null) {
  Object.defineProperty(performance, "getEntriesByType", {
    value: () => (type ? [{ type }] : []),
    configurable: true,
  });
}

afterEach(() => {
  jest.restoreAllMocks();
  Reflect.deleteProperty(performance, "getEntriesByType");
});

describe("isForcedReload", () => {
  it("is false on native, where there is no page reload", () => {
    mockNavigation("reload");
    expect(isForcedReload()).toBe(false);
  });

  it("is true on web when the page was reloaded", () => {
    jest.replaceProperty(Platform, "OS", "web");
    mockNavigation("reload");
    expect(isForcedReload()).toBe(true);
  });

  it("is false on web for a normal navigation or when the entry is missing", () => {
    jest.replaceProperty(Platform, "OS", "web");
    mockNavigation("navigate");
    expect(isForcedReload()).toBe(false);
    mockNavigation(null);
    expect(isForcedReload()).toBe(false);
  });
});
