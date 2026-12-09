import { describe, expect, it } from "@jest/globals";
import { parsePreference, resolveScheme } from "./theme-preference";

describe("resolveScheme", () => {
  it("follows the system when the preference is system", () => {
    expect(resolveScheme("system", "dark")).toBe("dark");
    expect(resolveScheme("system", "light")).toBe("light");
  });

  it("falls back to light when the system reports nothing", () => {
    expect(resolveScheme("system", null)).toBe("light");
    expect(resolveScheme("system", undefined)).toBe("light");
  });

  it("lets an explicit choice win over the system", () => {
    expect(resolveScheme("light", "dark")).toBe("light");
    expect(resolveScheme("dark", "light")).toBe("dark");
  });
});

describe("parsePreference", () => {
  it.each(["system", "light", "dark"] as const)("keeps %s", (value) => {
    expect(parsePreference(value)).toBe(value);
  });

  it.each([null, "", "sepia", "DARK"])("treats %p as system", (value) => {
    expect(parsePreference(value)).toBe("system");
  });
});
