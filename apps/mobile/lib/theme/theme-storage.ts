import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { THEME_PREFERENCE_KEY } from "./theme-preference";

// Same split as lib/supabase.ts: SecureStore doesn't exist on web.
/** Web storage answers synchronously, so the first frame can already use the saved theme. */
export function readPreferenceSync(): string | null | undefined {
  if (Platform.OS !== "web") return undefined;
  try {
    return window.localStorage.getItem(THEME_PREFERENCE_KEY);
  } catch {
    return null;
  }
}

export async function loadPreference(): Promise<string | null> {
  if (Platform.OS !== "web") return SecureStore.getItemAsync(THEME_PREFERENCE_KEY);
  try {
    return window.localStorage.getItem(THEME_PREFERENCE_KEY);
  } catch {
    return null;
  }
}

export async function savePreference(value: string): Promise<void> {
  if (Platform.OS !== "web") return SecureStore.setItemAsync(THEME_PREFERENCE_KEY, value);
  try {
    window.localStorage.setItem(THEME_PREFERENCE_KEY, value);
  } catch {
    // Private mode or blocked storage: the choice just won't survive a reload.
  }
}
