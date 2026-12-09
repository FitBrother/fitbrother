import { Text, View } from "react-native";
import { Target } from "lucide-react-native";
import { colors } from "@/lib/colors";
import { useDailySummary } from "@/lib/hooks/useDailySummary";
import { dayImpact, dayImpactText } from "@/lib/meals/day-impact";
import { useProfile } from "@/lib/profile/profile-context";
import { nutritionalDay } from "@/lib/time/nutritional-day";

/** How much the pending meal weighs on the goal of the day it belongs to. */
export function DayImpactLine({ kcal, consumedAt }: { kcal: number; consumedAt: string }) {
  const profile = useProfile();
  const day = nutritionalDay(new Date(consumedAt), profile);
  const summary = useDailySummary(day);
  const impact = summary.data ? dayImpact(kcal, summary.data.kcal, summary.data.goal_kcal) : null;
  if (!impact) return null;

  return (
    <View className="flex-row items-center gap-1.5">
      <Target size={14} color={colors.neutral[500]} />
      <Text
        style={{ fontVariant: ["tabular-nums"] }}
        className="flex-1 font-sans text-sm text-neutral-600"
      >
        {dayImpactText(impact)}
      </Text>
    </View>
  );
}
