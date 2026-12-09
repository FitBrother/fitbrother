import { View } from "react-native";
import { SkeletonBlock, SkeletonCircle } from "@/components/Skeleton";

/** Mirrors PlanChoice: Brô, headline, two plan cards side by side and the CTA. */
export function PaywallSkeleton() {
  return (
    <View className="gap-6">
      <View className="items-center gap-3">
        <SkeletonCircle size={160} />
        <SkeletonBlock width={220} height={36} radius={18} />
      </View>
      <View className="gap-3">
        <SkeletonBlock width="90%" height={36} radius={8} />
        <SkeletonBlock width="60%" height={36} radius={8} />
        <SkeletonBlock width="100%" height={16} radius={4} />
      </View>
      <View className="mt-2 flex-row gap-3">
        <View className="flex-1">
          <SkeletonBlock width="100%" height={104} radius={24} />
        </View>
        <View className="flex-1">
          <SkeletonBlock width="100%" height={104} radius={24} />
        </View>
      </View>
      <SkeletonBlock width="100%" height={60} radius={30} />
    </View>
  );
}
