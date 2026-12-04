import { type Palette, type Scheme, lightPalette, paletteFor } from "@/lib/theme/palette";

/**
 * JS mirror of the Tailwind tokens, for `react-native-svg`, Skia, Reanimated
 * and icon `color` props where className isn't available. It always holds the
 * active scheme: ThemeProvider calls `applyScheme` and remounts the tree, so
 * read it during render, never cache it in module scope.
 */
export const colors: Palette = structuredClone(lightPalette);

export function applyScheme(scheme: Scheme): void {
  const next = paletteFor(scheme);
  for (const key of Object.keys(next) as (keyof Palette)[]) {
    const value = next[key];
    if (typeof value === "string") (colors as Record<string, unknown>)[key] = value;
    else Object.assign(colors[key] as object, value);
  }
}

export function withAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
