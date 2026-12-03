import { View } from "react-native";
import { SkeletonBlock } from "@/components/Skeleton";

/** Espelha o PlanChoice: título, 4 benefícios, 2 cards de plano e o CTA. */
export function PaywallSkeleton() {
  return (
    <View className="mx-auto w-full max-w-[560px] flex-1 px-5 py-6">
      <View className="mt-7 gap-3">
        <SkeletonBlock width="80%" height={36} radius={8} />
        <SkeletonBlock width="100%" height={16} radius={4} />
        <SkeletonBlock width="70%" height={16} radius={4} />
      </View>
      <View className="mt-8 gap-3">
        <SkeletonBlock width="90%" height={18} radius={4} />
        <SkeletonBlock width="75%" height={18} radius={4} />
        <SkeletonBlock width="85%" height={18} radius={4} />
        <SkeletonBlock width="70%" height={18} radius={4} />
      </View>
      <View className="mt-6 gap-3">
        <SkeletonBlock width="100%" height={76} radius={16} />
        <SkeletonBlock width="100%" height={76} radius={16} />
        <SkeletonBlock width="100%" height={56} radius={28} />
      </View>
    </View>
  );
}
