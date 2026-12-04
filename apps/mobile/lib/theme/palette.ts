export type Scheme = "light" | "dark";

/** Light scheme: the original brand tokens (DESIGN_SYSTEM §2). */
export const lightPalette = {
  white: "#FFFFFF",
  black: "#000000",
  // Brand ink, kept dark in both schemes for camera/share surfaces.
  ink: "#04100C",
  inkSoft: "#0A1F17",
  canvas: "#F6F7F5",
  surface: "#FFFFFF",
  mist: "#ECEEEE",
  // Selected thumb of a segmented control sitting on a `neutral-100` track.
  raised: "#FFFFFF",
  // Foreground on `neutral-900` fills (dark buttons, selected chips).
  onInverse: "#FFFFFF",
  primary: {
    50: "#E9FCF5",
    100: "#C6F7E6",
    200: "#8FEFCD",
    300: "#4BE5AE",
    400: "#06D59F",
    500: "#05B789",
    600: "#04A87E",
    700: "#038266",
    800: "#02624D",
    900: "#014537",
  },
  calories: { 50: "#E9FCF5", 100: "#C6F7E6", 500: "#06D59F", 600: "#04A87E" },
  neutral: {
    50: "#F8FAFC",
    100: "#F1F5F9",
    200: "#E2E8F0",
    300: "#CBD5E1",
    400: "#94A3B8",
    500: "#64748B",
    600: "#475569",
    700: "#334155",
    800: "#1E293B",
    900: "#04100C",
  },
  danger: {
    50: "#FEF2F2",
    100: "#FEE2E2",
    200: "#FECACA",
    300: "#FCA5A5",
    400: "#F87171",
    500: "#EF4444",
    600: "#DC2626",
    700: "#B91C1C",
    800: "#991B1B",
    900: "#7F1D1D",
  },
  success: {
    50: "#F0FDF4",
    100: "#DCFCE7",
    200: "#BBF7D0",
    300: "#86EFAC",
    400: "#4ADE80",
    500: "#22C55E",
    600: "#16A34A",
    700: "#15803D",
    800: "#166534",
    900: "#14532D",
  },
  warning: {
    50: "#FFFBEB",
    100: "#FEF3C7",
    200: "#FDE68A",
    300: "#FCD34D",
    400: "#FBBF24",
    500: "#F59E0B",
    600: "#D97706",
    700: "#B45309",
    800: "#92400E",
    900: "#78350F",
  },
  protein: { 50: "#FFF1F2", 100: "#FFE4E6", 500: "#E8506B", 600: "#D13355" },
  carbs: { 50: "#FFFBEB", 100: "#FEF3C7", 500: "#D98A1C", 600: "#B86F12" },
  fat: { 50: "#F5F3FF", 100: "#EDE9FE", 500: "#7A5BE0", 600: "#6442C9" },
  streak: { 50: "#FFF7ED", 100: "#FFEDD5", 400: "#FB923C", 500: "#F97316", 600: "#EA580C" },
};

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };
export type Palette = Widen<typeof lightPalette>;

/**
 * Dark scheme: pure black canvas, carbon cards, one mint accent.
 * Tint steps (50–200) become dark washes and text steps (600–900) get lighter,
 * so every class keeps its role instead of its literal value.
 */
export const darkPalette: Palette = {
  white: "#FFFFFF",
  black: "#000000",
  ink: "#04100C",
  inkSoft: "#0A1F17",
  canvas: "#000000",
  surface: "#191919",
  mist: "#222222",
  raised: "#3D3D3D",
  onInverse: "#000000",
  primary: {
    50: "#06261D",
    100: "#0A3A2C",
    200: "#0F5A44",
    300: "#1C9C76",
    400: "#06D59F",
    500: "#05B789",
    600: "#1FDDA9",
    700: "#4BE5AE",
    800: "#8FEFCD",
    900: "#C6F7E6",
  },
  calories: { 50: "#06261D", 100: "#0A3A2C", 500: "#06D59F", 600: "#1FDDA9" },
  neutral: {
    50: "#000000",
    100: "#1F1F1F",
    200: "#2A2A2A",
    300: "#3D3D3D",
    400: "#7A7A7A",
    500: "#999999",
    600: "#B3B3B3",
    700: "#CCCCCC",
    800: "#EDEDED",
    900: "#FFFFFF",
  },
  danger: {
    50: "#2A0F0F",
    100: "#3B1414",
    200: "#5C1D1D",
    300: "#8B2C2C",
    400: "#F87171",
    500: "#F26464",
    600: "#F87171",
    700: "#FCA5A5",
    800: "#FECACA",
    900: "#FEE2E2",
  },
  success: {
    50: "#0B2416",
    100: "#0F3320",
    200: "#14532D",
    300: "#166534",
    400: "#4ADE80",
    500: "#22C55E",
    600: "#4ADE80",
    700: "#86EFAC",
    800: "#BBF7D0",
    900: "#DCFCE7",
  },
  warning: {
    50: "#2A1F06",
    100: "#3A2A08",
    200: "#5C430C",
    300: "#92400E",
    400: "#FBBF24",
    500: "#F59E0B",
    600: "#FBBF24",
    700: "#FCD34D",
    800: "#FDE68A",
    900: "#FEF3C7",
  },
  protein: { 50: "#2B0F16", 100: "#3D1520", 500: "#EE6A82", 600: "#F28BA0" },
  carbs: { 50: "#2A1C06", 100: "#3A2708", 500: "#E39A33", 600: "#EDB45E" },
  fat: { 50: "#1A1433", 100: "#251C47", 500: "#9077EA", 600: "#A894F0" },
  streak: { 50: "#2B1707", 100: "#3D200A", 400: "#FB923C", 500: "#F97316", 600: "#FB923C" },
};

export function paletteFor(scheme: Scheme): Palette {
  return scheme === "dark" ? darkPalette : lightPalette;
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function channels(hex: string): string {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");
}

/** `{ "--color-neutral-800": "30 41 59", ... }` for Tailwind's `rgb(var(--x) / <alpha-value>)`. */
export function cssVars(palette: Palette): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(palette)) {
    if (typeof value === "string") out[`--color-${kebab(key)}`] = channels(value);
    else
      for (const [step, hex] of Object.entries(value as Record<string, string>))
        out[`--color-${kebab(key)}-${step}`] = channels(hex);
  }
  return out;
}

/** Tailwind `colors` entries pointing at the variables `cssVars` emits. */
export function tailwindColors(): Record<string, string | Record<string, string>> {
  const ref = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;
  const out: Record<string, string | Record<string, string>> = {};
  for (const [key, value] of Object.entries(lightPalette)) {
    const name = kebab(key);
    if (typeof value === "string") out[name] = ref(name);
    else
      out[name] = Object.fromEntries(
        Object.keys(value).map((step) => [step, ref(`${name}-${step}`)]),
      );
  }
  return out;
}
