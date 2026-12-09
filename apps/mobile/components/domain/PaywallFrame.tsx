import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DarkScope } from "@/components/theme/DarkScope";

/** The paywall is always dark: it's the one screen meant to feel like a stage. */
export function PaywallFrame({ children }: { children: ReactNode }) {
  return (
    <DarkScope>
      <SafeAreaView className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View className="mx-auto w-full max-w-[480px] flex-1 px-5 pb-8 pt-4">{children}</View>
        </ScrollView>
      </SafeAreaView>
    </DarkScope>
  );
}
