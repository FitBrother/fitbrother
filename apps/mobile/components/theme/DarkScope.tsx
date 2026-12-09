import { vars } from "nativewind";
import type { ReactNode } from "react";
import { View } from "react-native";
import { cssVars, darkPalette } from "@/lib/theme/palette";
import { PaletteScopeProvider } from "@/lib/theme/palette-scope";

const DARK_VARS = vars(cssVars(darkPalette));

/** Renders its subtree on the dark palette whatever the app theme is. */
export function DarkScope({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <PaletteScopeProvider value={darkPalette}>
      <View style={DARK_VARS} className={`flex-1 bg-neutral-50 ${className}`}>
        {children}
      </View>
    </PaletteScopeProvider>
  );
}
