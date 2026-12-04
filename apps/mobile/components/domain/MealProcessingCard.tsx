import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Bro } from "@/components/domain/bro/Bro";
import { PROCESSING_STEP_MS, processingStage } from "@/lib/meals/processing-stage";
import { shadows } from "@/lib/shadows";

interface MealProcessingCardProps {
  source: string;
  createdAt: string;
}

/** Stands in for a meal while the AI reads it: Brô acts out each step. */
export function MealProcessingCard({ source, createdAt }: MealProcessingCardProps) {
  const startedAt = Date.parse(createdAt);
  const [now, setNow] = useState(() => Date.now());
  const stage = processingStage(now - startedAt, source);
  const reduced = useReducedMotion();
  const glow = useSharedValue(1);

  useEffect(() => {
    if (stage.step === 2) return;
    const nextStepAt = startedAt + (stage.step + 1) * PROCESSING_STEP_MS;
    const id = setTimeout(() => setNow(Date.now()), Math.max(0, nextStepAt - Date.now()));
    return () => clearTimeout(id);
  }, [stage.step, startedAt]);

  useEffect(() => {
    if (reduced) return;
    glow.value = withRepeat(withTiming(0.55, { duration: 800 }), -1, true);
  }, [glow, reduced]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <View
      style={shadows.card}
      className="mx-4 mt-2 flex-row items-center gap-3 rounded-[26px] bg-surface p-4"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Registrando refeição: ${stage.label}`}
      accessibilityLiveRegion="polite"
    >
      <View className="h-[72px] w-[72px] items-center justify-center rounded-2xl bg-neutral-100">
        <Bro pose={stage.pose} size={68} />
      </View>
      <View className="flex-1 gap-2">
        <Animated.View style={glowStyle}>
          <Text className="font-sans-semibold text-base text-neutral-800" numberOfLines={1}>
            {stage.label}
          </Text>
        </Animated.View>
        <View className="flex-row gap-1.5">
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              className={`h-1 w-6 rounded-full ${i <= stage.step ? "bg-primary-400" : "bg-neutral-200"}`}
            />
          ))}
        </View>
        <Text className="font-sans text-sm text-neutral-500">O Brô já anota pra você.</Text>
      </View>
    </View>
  );
}
