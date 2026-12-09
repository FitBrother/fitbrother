import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { usePalette } from "@/lib/theme/palette-scope";

import type { DimensionValue, ViewStyle } from "react-native";

// DESIGN_SYSTEM §12.11 references duration.slower, which isn't in the motion
// tokens yet (same gap noted in StreakCounter.tsx). A calm ~1000ms breath
// reads better than the 400ms "slow" for an infinite shimmer loop; kept
// local until the token is added.
const SHIMMER_MS = 1000;

/**
 * Base shimmer block (§12.11): loops between `neutral-100` (base) and
 * `neutral-200`, Reanimated `interpolateColor`. `SkeletonText`/`SkeletonCircle`
 * compose this; use it directly for custom shapes.
 */
export function SkeletonBlock({
  width,
  height,
  radius = 8,
  style,
}: {
  width: DimensionValue;
  // `DimensionValue` como a largura, e não `number`: um bloco que preenche um
  // contêiner de proporção fixa (a foto 4:5 do feed) precisa de "100%" — a
  // altura em pixel só é conhecida depois do layout.
  height: DimensionValue;
  radius?: number;
  style?: ViewStyle;
}) {
  const progress = useSharedValue(0);
  const reduced = useReducedMotion();
  const palette = usePalette();
  const base = palette.neutral[100];
  const peak = palette.neutral[200];

  useEffect(() => {
    if (reduced) return;
    progress.value = withRepeat(withTiming(1, { duration: SHIMMER_MS }), -1, true);
  }, [progress, reduced]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: reduced ? base : interpolateColor(progress.value, [0, 1], [base, peak]),
  }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      // `backgroundColor: neutral[100]` já no style base (não só no
      // `animatedStyle`): o Reanimated aplica o estilo animado um frame
      // depois do primeiro paint, e sem essa cor de partida o bloco nascia
      // transparente — deixava o que estivesse atrás (ex.: o `bg-primary-100`
      // do Avatar) aparecer por um instante antes do cinza "vestir" o
      // skeleton.
      style={[{ width, height, borderRadius: radius, backgroundColor: base }, animatedStyle, style]}
    />
  );
}

/** Placeholder circular — avatares, ícones (§12.11). */
export function SkeletonCircle({ size, style }: { size: number; style?: ViewStyle }) {
  return <SkeletonBlock width={size} height={size} radius={size / 2} style={style} />;
}

/**
 * `n` linhas de texto placeholder. A última linha encolhe (~60%) pra imitar
 * o fim natural de uma frase, a menos que `lastLineWidth` seja passado.
 */
export function SkeletonText({
  lines = 1,
  lineHeight = 14,
  gap = 8,
  lastLineWidth = "60%",
}: {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastLineWidth?: DimensionValue;
}) {
  return (
    <View style={{ gap }}>
      {Array.from({ length: lines }, (_, i) => (
        <SkeletonBlock
          key={i}
          width={i === lines - 1 && lines > 1 ? lastLineWidth : "100%"}
          height={lineHeight}
          radius={4}
        />
      ))}
    </View>
  );
}
