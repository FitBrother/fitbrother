import { colorScheme as nativewindScheme, vars } from "nativewind";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Platform, useColorScheme, View } from "react-native";
import { applyScheme } from "@/lib/colors";
import { cssVars, paletteFor, type Scheme } from "./palette";
import { parsePreference, resolveScheme, type ThemePreference } from "./theme-preference";
import { loadPreference, readPreferenceSync, savePreference } from "./theme-storage";

interface ThemeContextValue {
  preference: ThemePreference;
  scheme: Scheme;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyWebVars(scheme: Scheme) {
  if (typeof document === "undefined") return;
  // On web the variables go on <html> so portals (modals, sheets) inherit them too.
  const root = document.documentElement;
  for (const [name, value] of Object.entries(cssVars(paletteFor(scheme))))
    root.style.setProperty(name, value);
  root.style.colorScheme = scheme;
  root.style.backgroundColor = paletteFor(scheme).neutral[50];
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference | null>(() => {
    const stored = readPreferenceSync();
    return stored === undefined ? null : parsePreference(stored);
  });
  const scheme = resolveScheme(preference ?? "system", system === "dark" ? "dark" : "light");

  useEffect(() => {
    let alive = true;
    loadPreference().then((raw) => {
      if (alive) setPreferenceState((current) => current ?? parsePreference(raw));
    });
    return () => {
      alive = false;
    };
  }, []);

  // Swapped during render, not in an effect: children read `colors` as they render.
  const applied = useRef<Scheme | null>(null);
  if (applied.current !== scheme) {
    applied.current = scheme;
    applyScheme(scheme);
    nativewindScheme.set(scheme);
    if (Platform.OS === "web") applyWebVars(scheme);
  }

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    void savePreference(next);
  }, []);

  const value = useMemo(
    () => ({ preference: preference ?? "system", scheme, setPreference }),
    [preference, scheme, setPreference],
  );

  const nativeVars = useMemo(
    () => (Platform.OS === "web" ? undefined : vars(cssVars(paletteFor(scheme)))),
    [scheme],
  );

  if (preference === null) return null;

  return (
    <ThemeContext.Provider value={value}>
      {/* Keyed so every screen re-reads `colors` after a scheme change. */}
      <View key={scheme} style={[{ flex: 1 }, nativeVars]}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
