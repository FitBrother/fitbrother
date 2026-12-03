import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Check } from "lucide-react-native";
import {
  PLAN_PRICES,
  TRIAL_DAYS,
  annualSavingsPercent,
  type BillingInterval,
} from "@fitbrother/shared";
import { Button } from "@/components/Button";
import { colors } from "@/lib/colors";

interface PlanChoiceProps {
  pending: boolean;
  onSubscribe: (interval: BillingInterval) => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryDisabled?: boolean;
  /** Falso para quem já assinou antes: o checkout não dá trial de novo, a UI não promete. */
  trialEligible?: boolean;
}

const NUM: { fontVariant: ["tabular-nums"] } = { fontVariant: ["tabular-nums"] };

const BENEFITS = [
  "Registre refeições por texto, áudio ou foto com IA",
  "Calorias e macros calculados na hora",
  "Registro direto pelo WhatsApp",
  "Streaks, conquistas e ranking com amigos",
];

function brl(value: number): string {
  return `R$ ${value}`;
}

interface PlanCardProps {
  interval: BillingInterval;
  selected: boolean;
  onPress: () => void;
}

function PlanCard({ interval, selected, onPress }: PlanCardProps) {
  const price = PLAN_PRICES[interval];
  const isYear = interval === "year";
  const title = isYear ? "Anual" : "Mensal";
  const detail = isYear ? `cobrado ${brl(price.totalBRL)} por ano` : "cobrado todo mês";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`Plano ${title.toLowerCase()}, ${brl(price.monthlyBRL)} por mês, ${detail}`}
      className={[
        "min-h-[44px] flex-row items-center gap-3 rounded-2xl border-2 bg-white px-4 py-4",
        selected ? "border-primary-400 bg-primary-50" : "border-neutral-200",
      ].join(" ")}
    >
      <View
        className={[
          "h-6 w-6 items-center justify-center rounded-full border-2",
          selected ? "border-primary-400 bg-primary-400" : "border-neutral-300",
        ].join(" ")}
      >
        {selected ? <Check size={14} color={colors.neutral[50]} strokeWidth={3} /> : null}
      </View>
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-sans-semibold text-neutral-800">{title}</Text>
          {isYear ? (
            <View className="rounded-full bg-success-500 px-2 py-0.5">
              <Text className="text-xs font-sans-bold text-white">
                Economize {annualSavingsPercent()}%
              </Text>
            </View>
          ) : null}
        </View>
        <Text style={NUM} className="mt-0.5 text-sm font-sans text-neutral-500">
          {detail}
        </Text>
      </View>
      <Text style={NUM} className="text-lg font-display-bold text-neutral-800">
        {brl(price.monthlyBRL)}/mês
      </Text>
    </Pressable>
  );
}

export function PlanChoice({
  pending,
  onSubscribe,
  secondaryLabel,
  onSecondary,
  secondaryDisabled = false,
  trialEligible = true,
}: PlanChoiceProps) {
  // Anual pré-selecionado: é o plano que o paywall quer vender, e o desconto
  // só aparece como argumento se ele for o ponto de partida.
  const [selected, setSelected] = useState<BillingInterval>("year");
  const ctaLabel = trialEligible ? `Começar ${TRIAL_DAYS} dias grátis` : "Assinar agora";
  const reassurance = trialEligible
    ? `${TRIAL_DAYS} dias grátis · 1 teste grátis por cartão · cancele quando quiser`
    : "Cancele quando quiser, direto pelo seu perfil";

  return (
    <View className="gap-5">
      <View className="gap-2.5">
        {BENEFITS.map((benefit) => (
          <View key={benefit} className="flex-row items-start gap-2.5">
            <View className="mt-0.5 h-5 w-5 items-center justify-center rounded-full bg-primary-50">
              <Check size={12} color={colors.primary[600]} strokeWidth={3} />
            </View>
            <Text className="flex-1 text-sm font-sans-medium text-neutral-700">{benefit}</Text>
          </View>
        ))}
      </View>

      <View accessibilityRole="radiogroup" className="gap-3">
        <PlanCard
          interval="year"
          selected={selected === "year"}
          onPress={() => setSelected("year")}
        />
        <PlanCard
          interval="month"
          selected={selected === "month"}
          onPress={() => setSelected("month")}
        />
      </View>

      <View className="gap-2">
        <Button
          label={ctaLabel}
          size="lg"
          loading={pending}
          disabled={pending}
          onPress={() => onSubscribe(selected)}
          accessibilityRole="button"
          accessibilityLabel={`${ctaLabel} no plano ${selected === "year" ? "anual" : "mensal"}`}
        />
        <Text className="text-center text-xs font-sans text-neutral-500">{reassurance}</Text>
      </View>

      {secondaryLabel && onSecondary ? (
        <Button
          label={secondaryLabel}
          variant="ghost"
          size="md"
          disabled={secondaryDisabled}
          onPress={onSecondary}
          accessibilityRole="button"
        />
      ) : null}
    </View>
  );
}
