import type { Scheme } from "./palette";

export type ThemePreference = "system" | "light" | "dark";

export const THEME_PREFERENCE_KEY = "fitbrother.theme";

export function parsePreference(raw: string | null | undefined): ThemePreference {
  return raw === "light" || raw === "dark" || raw === "system" ? raw : "system";
}

export function resolveScheme(
  preference: ThemePreference,
  system: Scheme | null | undefined,
): Scheme {
  if (preference !== "system") return preference;
  return system ?? "light";
}
