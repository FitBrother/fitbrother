import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ImagePlus, Pencil, Share2, Sparkles, Trash2 } from "lucide-react-native";
import type { MealResponse } from "@fitbrother/shared";
import { getMeal } from "@/lib/api/meals";
import { mealDetailKey } from "@/lib/hooks/useMealsForDay";
import { useConfirmMeal } from "@/lib/hooks/useConfirmMeal";
import { useDeleteMeal } from "@/lib/hooks/useDeleteMeal";
import { useUpdateMeal } from "@/lib/hooks/useUpdateMeal";
import { useProfile } from "@/lib/profile/profile-context";
import { useDialog } from "@/lib/dialog/dialog-context";
import { useToast } from "@/lib/toast/toast-context";
import { nutritionalDay } from "@/lib/time/nutritional-day";
import { colors } from "@/lib/colors";
import { shadows } from "@/lib/shadows";
import { MealItemRowSwipeable } from "@/components/domain/MealItemRowSwipeable";
import { MacroLegendInline, MacroSplitBorder } from "@/components/domain/MacroSplitBar";
import { MealDetailSkeleton } from "@/components/domain/MealDetailSkeleton";
import { MealReviewSummary } from "@/components/domain/MealReviewSummary";
import { useDailySummary } from "@/lib/hooks/useDailySummary";
import { dayImpact } from "@/lib/meals/day-impact";

function toPatchItem(it: MealResponse["items"][number]) {
  return {
    id: it.id,
    description: it.description,
    quantity: it.quantity,
    unit: it.unit,
    kcal: it.kcal,
    protein_g: it.protein_g,
    carbs_g: it.carbs_g,
    fat_g: it.fat_g,
  };
}

const NUM: { fontVariant: ["tabular-nums"] } = { fontVariant: ["tabular-nums"] };

export default function MealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const profile = useProfile();
  const confirm = useConfirmMeal();
  const remove = useDeleteMeal();
  const dialog = useDialog();
  const toast = useToast();
  const query = useQuery({
    queryKey: mealDetailKey(id ?? ""),
    queryFn: () => getMeal(id!),
    enabled: Boolean(id),
  });
  // day depende do meal carregado; antes disso vai como "" (mutate só é
  // chamado depois que `meal` já existe).
  const day = query.data ? nutritionalDay(new Date(query.data.consumed_at), profile) : "";
  const update = useUpdateMeal(id ?? "", day);
  // Só serve à revisão; com `day` vazio a query nem dispara.
  const summary = useDailySummary(query.data?.review_required ? day : "");

  if (query.isLoading || !id) {
    return <MealDetailSkeleton />;
  }
  if (query.isError || !query.data) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-neutral-50 px-6">
        <Text className="text-base font-sans text-neutral-600">Refeição não encontrada.</Text>
      </SafeAreaView>
    );
  }

  const meal = query.data;
  const impact = summary.data
    ? dayImpact(meal.total_kcal, summary.data.kcal, summary.data.goal_kcal)
    : null;
  const openEdit = () =>
    router.push({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pathname: "/(app)/meal/[id]/edit" as any,
      params: { id: meal.id },
    });

  const handleConfirm = () => {
    confirm.mutate(
      { id: meal.id, day },
      { onError: () => toast({ variant: "error", message: "Não foi possível confirmar" }) },
    );
  };

  const excluirRefeicao = () => {
    remove.mutate(
      { id: meal.id, day },
      {
        onSuccess: () => router.back(),
        onError: () => toast({ variant: "error", message: "Não foi possível excluir" }),
      },
    );
  };

  const handleDelete = async () => {
    const ok = await dialog.confirm({
      title: "Excluir refeição?",
      description: "Essa ação não pode ser desfeita.",
      confirmLabel: "Excluir",
      destructive: true,
    });
    if (ok) excluirRefeicao();
  };

  const handleRemoveItem = async (itemId: string) => {
    const remaining = meal.items.filter((it) => it.id !== itemId);
    if (remaining.length === 0) {
      // Cascade: remover o último item exclui a refeição.
      const ok = await dialog.confirm({
        title: "Excluir refeição?",
        description: "Esse era o último item. Remover vai excluir a refeição inteira.",
        confirmLabel: "Excluir",
        destructive: true,
      });
      if (ok) excluirRefeicao();
      return;
    }
    update.mutate(
      { items: remaining.map(toPatchItem) },
      { onError: () => toast({ variant: "error", message: "Não foi possível remover" }) },
    );
  };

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
        <Text className="ml-2 flex-1 text-xl font-display-bold text-neutral-800">Refeição</Text>
        <Pressable
          onPress={openEdit}
          accessibilityLabel="Editar refeição"
          accessibilityRole="button"
          className="min-h-[44px] min-w-[44px] items-center justify-center"
        >
          <Pencil size={20} color={colors.neutral[800]} />
        </Pressable>
        <Pressable
          onPress={() => void handleDelete()}
          disabled={remove.isPending}
          accessibilityLabel="Excluir refeição"
          accessibilityRole="button"
          className="min-h-[44px] min-w-[44px] items-center justify-center disabled:opacity-50"
        >
          <Trash2 size={20} color={colors.danger[500]} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {meal.review_required ? <MealReviewSummary meal={meal} impact={impact} /> : null}

        {/* Mesma faixa-borda dos cards de item logo abaixo. Com a barra no meio
            deste card e na borda dos outros, a mesma informação aparecia de
            duas formas diferentes na mesma tela. */}
        <View style={shadows.card} className="mx-4 mt-2 overflow-hidden rounded-[26px] bg-white">
          <View className="flex-row items-center justify-between gap-2 p-4">
            {/* Aqui a caloria CONTINUA em 3xl, ao contrário do card do feed: esta
                tela é sobre esta refeição, e o número é o assunto. No feed ele é
                contexto de um post e foi reduzido por isso. */}
            <View className="flex-row items-baseline gap-1.5">
              <Text style={NUM} className="text-3xl font-display-bold text-neutral-800">
                {Math.round(meal.total_kcal)}
              </Text>
              <Text className="font-sans-medium text-base text-neutral-500">kcal</Text>
            </View>
            <MacroLegendInline
              protein={meal.total_protein_g}
              carbs={meal.total_carbs_g}
              fat={meal.total_fat_g}
            />
          </View>
          <MacroSplitBorder
            protein={meal.total_protein_g}
            carbs={meal.total_carbs_g}
            fat={meal.total_fat_g}
          />
        </View>

        {meal.ai_feedback ? (
          <View className="mx-4 mt-3 flex-row items-start gap-2 rounded-2xl bg-primary-50 p-4">
            <Sparkles size={18} color={colors.primary[600]} />
            <Text className="flex-1 text-sm font-sans-medium text-primary-700">
              {meal.ai_feedback}
            </Text>
          </View>
        ) : null}

        <Text className="ml-4 mt-5 text-xs font-sans-semibold uppercase text-neutral-500">
          Itens
        </Text>
        <View className="mx-4 mt-2 gap-2">
          {meal.items.map((item) => (
            <MealItemRowSwipeable
              key={item.id}
              item={item}
              onDelete={() => void handleRemoveItem(item.id)}
              review={meal.review_required}
            />
          ))}
        </View>

        {/* Os dois destinos, um embaixo do outro e nomeados.
            Compartilhar sai do app como imagem, pela câmera de story; Novo post
            fica dentro dele, no feed. O primário é o de fora porque é o que
            leva a marca para quem ainda não está aqui. */}
        {!meal.review_required && (
          <View className="mt-6 gap-2 px-4">
            <Pressable
              onPress={() => router.push(`/(app)/share/meal/${meal.id}` as never)}
              accessibilityRole="button"
              accessibilityLabel="Compartilhar"
              className="min-h-[52px] flex-row items-center justify-center rounded-full bg-primary-400 px-6 py-3 active:bg-primary-500"
            >
              <Share2 size={18} color={colors.neutral[50]} />
              <Text className="ml-2 text-base font-sans-semibold text-white">Compartilhar</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/(app)/post/new" as never,
                  params: { meal_id: meal.id },
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Novo post"
              style={shadows.card}
              className="min-h-[52px] flex-row items-center justify-center rounded-full bg-white px-6 py-3 active:opacity-70"
            >
              <ImagePlus size={18} color={colors.neutral[700]} />
              <Text className="ml-2 text-base font-sans-semibold text-neutral-700">Novo post</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Fixo no rodapé enquanto está em revisão: a decisão desta tela é
          "está certo ou não", e ela não pode ficar escondida abaixo dos itens. */}
      {meal.review_required && (
        <View
          style={shadows.floating}
          className="flex-row gap-2 border-t border-neutral-100 bg-white px-4 pb-4 pt-3"
        >
          <Pressable
            onPress={openEdit}
            accessibilityRole="button"
            accessibilityLabel="Corrigir refeição"
            className="min-h-[52px] flex-1 items-center justify-center rounded-full border border-neutral-200 bg-white px-4 active:opacity-70"
          >
            <Text className="text-base font-sans-semibold text-neutral-700">Corrigir</Text>
          </Pressable>
          <Pressable
            onPress={handleConfirm}
            disabled={confirm.isPending}
            accessibilityRole="button"
            accessibilityLabel="Confirmar refeição"
            className="min-h-[52px] flex-[2] items-center justify-center rounded-full bg-primary-400 px-4 active:bg-primary-500 disabled:opacity-60"
          >
            <Text className="text-base font-sans-semibold text-white">
              {confirm.isPending ? "Confirmando…" : "Está certo"}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
