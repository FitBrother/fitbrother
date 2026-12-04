import { createContext, useContext } from "react";
import { colors } from "@/lib/colors";
import type { Palette } from "./palette";

const PaletteScope = createContext<Palette | null>(null);

export const PaletteScopeProvider = PaletteScope.Provider;

/** The palette for this subtree: a forced scope (DarkScope) or the app theme. */
export function usePalette(): Palette {
  return useContext(PaletteScope) ?? colors;
}
