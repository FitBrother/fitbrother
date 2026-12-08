import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, Lock, Share2, Trophy } from "lucide-react-native";
import { useRouter } from "expo-router";
import { AchievementCardSkeleton } from "@/components/domain/AchievementCardSkeleton";
import { Bro } from "@/components/domain/bro/Bro";
import { colors } from "@/lib/colors";
import { friendlyApiError } from "@/lib/errors";
import { useAchievements, useMyAchievements } from "@/lib/hooks/useAchievements";
import { useCreateAchievementPost } from "@/lib/hooks/useCreatePost";
import { useToast } from "@/lib/toast/toast-context";

export default function AchievementsScreen() {
  const router = useRouter();
  // Catálogo (M5.2) + desbloqueios do usuário, mesclados aqui: cada item do
  // catálogo recebe unlocked_at se estiver em user_achievements.
  const catalog = useAchievements();
  const mine = useMyAchievements();
  const shareAchievement = useCreateAchievementPost();
  const toast = useToast();
  const isLoading = catalog.isLoading || mine.isLoading;

  const unlockedAt = new Map((mine.data ?? []).map((u) => [u.achievement_id, u.unlocked_at]));
  const items = [...(catalog.data ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((a) => ({ ...a, unlocked_at: unlockedAt.get(a.id) ?? null }));
  const unlockedCount = items.filter((a) => a.unlocked_at).length;

  return (
    <SafeAreaView className="flex-1 bg-neutral-50 md:mx-auto md:w-full md:max-w-[640px]">
      <View className="flex-row items-center px-4 py-2">
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Voltar"
          accessibilityRole="button"
          className="min-h-[44px] min-w-[44px] items-center justify-center"
        >
          <ChevronLeft size={24} color={colors.neutral[800]} />
        </Pressable>
        <Text className="ml-2 text-xl font-display-bold text-neutral-800">Conquistas</Text>
      </View>

      {isLoading ? (
        <View className="gap-3 px-5 pb-10 pt-1">
          <AchievementCardSkeleton />
          <AchievementCardSkeleton />
          <AchievementCardSkeleton />
          <AchievementCardSkeleton />
          <AchievementCardSkeleton />
        </View>
      ) : (
        <ScrollView contentContainerClassName="px-5 pb-10 gap-3">
          <View className="mb-2 items-center">
            <Bro look="sticker" pose={unlockedCount > 0 ? "celebrating" : "idle"} size={112} />
            <Text
              className="mt-2 font-sans-medium text-sm text-neutral-500"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {unlockedCount} de {items.length} desbloqueadas
            </Text>
          </View>
          {items.map((a) => {
            const unlocked = Boolean(a.unlocked_at);
            return (
              <View
                key={a.code}
                className={`flex-row items-center gap-3 rounded-2xl border p-4 ${
                  unlocked ? "border-warning-400 bg-surface" : "border-neutral-200 bg-neutral-100"
                }`}
              >
                <View
                  className={`h-12 w-12 items-center justify-center rounded-full ${
                    unlocked ? "bg-warning-100" : "bg-neutral-200"
                  }`}
                >
                  {unlocked ? (
                    <Trophy size={24} color={colors.warning[400]} />
                  ) : (
                    <Lock size={20} color={colors.neutral[400]} />
                  )}
                </View>
                <View className="flex-1">
                  <Text
                    className={`font-sans-semibold text-base ${
                      unlocked ? "text-neutral-800" : "text-neutral-500"
                    }`}
                  >
                    {a.title}
                  </Text>
                  <Text className="font-sans text-sm text-neutral-500">{a.description}</Text>
                </View>
                {unlocked ? (
                  <Pressable
                    onPress={() =>
                      shareAchievement.mutate(
                        {
                          achievement_id: a.id,
                          caption: `Desbloqueei: ${a.title}`,
                        },
                        {
                          onSuccess: () =>
                            toast({ variant: "success", message: "Compartilhado no feed" }),
                          onError: () => toast({ variant: "error", message: friendlyApiError() }),
                        },
                      )
                    }
                    disabled={shareAchievement.isPending}
                    accessibilityRole="button"
                    accessibilityLabel={`Compartilhar ${a.title}`}
                    className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full"
                  >
                    <Share2 size={20} color={colors.neutral[700]} />
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
