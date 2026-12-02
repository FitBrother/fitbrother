import { Clock, MessageSquareQuote, Target } from "lucide-react-native";
import { Text, View } from "react-native";
import type { MealResponse } from "@fitbrother/shared";
import { MEAL_TYPE_NAME } from "@/components/domain/MealCard";
import { colors } from "@/lib/colors";
import type { DayImpact } from "@/lib/meals/day-impact";
import { shadows } from "@/lib/shadows";

const NUM: { fontVariant: ["tabular-nums"] } = { fontVariant: ["tabular-nums"] };

function hora(iso: string): string {
  const d = new Date(iso);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}

function impactoTexto({ percentOfGoal, remainingKcal }: DayImpact): string {
  const resto =
    remainingKcal >= 0
      ? `restam ${remainingKcal.toLocaleString("pt-BR")} kcal`
      : `passa ${Math.abs(remainingKcal).toLocaleString("pt-BR")} kcal da meta`;
  return `${percentOfGoal}% da sua meta de hoje · ${resto}`;
}

/**
 * Topo da refeição em revisão: o que a pessoa disse lado a lado com o que a IA
 * entendeu, pra ela bater o olho e saber se pode confirmar. Só aparece com
 * `review_required` — depois de confirmada, a tela volta a ser sobre o número.
 */
export function MealReviewSummary({
  meal,
  impact,
}: {
  meal: MealResponse;
  impact: DayImpact | null;
}) {
  const n = meal.items.length;
  const itens = n === 1 ? "1 item identificado" : `${n} itens identificados`;

  return (
    <View style={shadows.card} className="mx-4 mt-2 gap-3 rounded-[26px] bg-white p-4">
      {meal.raw_input ? (
        <View className="gap-1">
          <View className="flex-row items-center gap-1.5">
            <MessageSquareQuote size={14} color={colors.neutral[500]} />
            <Text className="text-xs font-sans-semibold uppercase text-neutral-500">
              Você disse
            </Text>
          </View>
          <Text className="text-base font-sans-medium text-neutral-800">
            {`“${meal.raw_input}”`}
          </Text>
        </View>
      ) : null}

      <View className="flex-row flex-wrap items-center gap-2">
        <View className="flex-row items-center gap-1 rounded-full bg-neutral-100 px-3 py-1">
          <Clock size={12} color={colors.neutral[600]} />
          <Text style={NUM} className="text-xs font-sans-medium text-neutral-700">
            {`${MEAL_TYPE_NAME[meal.meal_type]} · ${hora(meal.consumed_at)}`}
          </Text>
        </View>
        <View className="rounded-full bg-primary-50 px-3 py-1">
          <Text style={NUM} className="text-xs font-sans-semibold text-primary-700">
            {itens}
          </Text>
        </View>
      </View>

      {impact ? (
        <View className="flex-row items-center gap-1.5">
          <Target size={14} color={colors.neutral[500]} />
          <Text style={NUM} className="flex-1 text-sm font-sans text-neutral-600">
            {impactoTexto(impact)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
