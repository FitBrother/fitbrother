import { useState } from "react";
import * as Linking from "expo-linking";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Check } from "lucide-react-native";
import {
  PLAN_PRICES,
  TRIAL_DAYS,
  annualSavingsPercent,
  firstChargeLabel,
  withName,
  type BillingInterval,
} from "@fitbrother/shared";
import { Button } from "@/components/Button";
import { Bro } from "@/components/domain/bro/Bro";
import { legalUrls } from "@/lib/legal";
import { darkPalette as dark } from "@/lib/theme/palette";

interface PlanChoiceProps {
  pending: boolean;
  onSubscribe: (interval: BillingInterval, trial: boolean) => void;
  subtitle?: string;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryDisabled?: boolean;
  /** Falso para quem já assinou antes: o checkout não dá trial de novo, a UI não promete. */
  trialEligible?: boolean;
  /** Brô calls the user by name when it is known; without it the line has no vocative. */
  firstName?: string | null;
}

const NUM: { fontVariant: ["tabular-nums"] } = { fontVariant: ["tabular-nums"] };

const BENEFITS = [
  "Registre refeições por texto, áudio ou foto com IA",
  "Calorias e macros calculados na hora",
  "Registro direto pelo WhatsApp",
  "Streaks, conquistas e ranking com amigos",
];

const BRO_LINE: Record<BillingInterval, string> = {
  year: "Um ano inteiro comigo?",
  month: "Bora começar!",
};

function brl(value: number): string {
  const text = Number.isInteger(value) ? String(value) : value.toFixed(2).replace(".", ",");
  return `R$ ${text}`;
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
        "min-h-[44px] flex-1 rounded-3xl border-2 px-4 pb-4 pt-5",
        selected ? "border-primary-400 bg-primary-50" : "border-neutral-200 bg-surface",
      ].join(" ")}
    >
      {isYear ? (
        <View className="absolute -top-3 left-4 rounded-full bg-primary-400 px-2.5 py-0.5">
          <Text className="font-sans-bold text-xs text-ink">
            Economize {annualSavingsPercent()}%
          </Text>
        </View>
      ) : null}
      <Text className="font-sans-semibold text-sm text-neutral-600">{title}</Text>
      <Text style={NUM} className="mt-1 font-display-bold text-2xl text-neutral-900">
        {brl(price.monthlyBRL)}/mês
      </Text>
      <Text style={NUM} className="mt-1 font-sans text-xs text-neutral-500">
        {detail}
      </Text>
    </Pressable>
  );
}

interface PopButtonProps {
  label: string;
  detail: string;
  loading: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}

interface TrialButtonProps {
  label: string;
  detail: string;
  disabled: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}

/** Outlined, so the trial stays visible without competing with the primary CTA. */
function TrialButton({ label, detail, disabled, onPress, accessibilityLabel }: TrialButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      className="min-h-[52px] items-center justify-center rounded-full border-2 border-neutral-300 px-4 py-1.5"
    >
      <Text className="font-sans-semibold text-base text-neutral-900">{label}</Text>
      <Text style={NUM} className="font-sans text-xs text-neutral-500">
        {detail}
      </Text>
    </Pressable>
  );
}

/** CTA that sits on a darker lip and sinks into it when pressed. */
function PopButton({ label, detail, loading, onPress, accessibilityLabel }: PopButtonProps) {
  return (
    <View className="rounded-full bg-primary-700">
      <Pressable
        onPress={onPress}
        disabled={loading}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: loading, busy: loading }}
        style={({ pressed }) => ({ transform: [{ translateY: pressed || loading ? 0 : -5 }] })}
        className="min-h-[60px] items-center justify-center rounded-full bg-primary-400 px-6 py-2"
      >
        {loading ? (
          <ActivityIndicator color={dark.black} />
        ) : (
          <>
            <Text className="font-display-bold text-lg text-ink">{label}</Text>
            <Text style={NUM} className="font-sans-semibold text-xs text-ink">
              {detail}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

export function PlanChoice({
  pending,
  onSubscribe,
  subtitle,
  secondaryLabel,
  onSecondary,
  secondaryDisabled = false,
  trialEligible = true,
  firstName = null,
}: PlanChoiceProps) {
  // Anual pré-selecionado: é o plano que o paywall quer vender, e o desconto
  // só aparece como argumento se ele for o ponto de partida.
  const [selected, setSelected] = useState<BillingInterval>("year");
  const total = brl(PLAN_PRICES[selected].totalBRL);
  const planWord = selected === "year" ? "anual" : "mensal";
  const reassurance = trialEligible
    ? "1 teste grátis por cartão · cancele quando quiser"
    : "Cancele quando quiser, direto pelo seu perfil";

  return (
    <View className="gap-6">
      <View className="items-center">
        <View className="h-40 w-40 items-center justify-center rounded-full bg-primary-50">
          <Bro pose={selected === "year" ? "crowned" : "celebrating"} size={136} />
        </View>
        <View className="-mt-3 rounded-full border border-neutral-200 bg-neutral-100 px-4 py-2">
          <Text className="font-sans-semibold text-sm text-neutral-800">
            {withName(BRO_LINE[selected], firstName)}
          </Text>
        </View>
      </View>

      <View className="gap-2">
        <Text className="font-display-bold text-4xl text-neutral-900">
          Registre comendo, não <Text className="bg-primary-400 text-ink"> contando </Text>.
        </Text>
        {subtitle ? <Text className="font-sans text-base text-neutral-600">{subtitle}</Text> : null}
      </View>

      <View accessibilityRole="radiogroup" className="mt-2 flex-row gap-3">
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

      <View className="gap-3">
        <PopButton
          label="Assinar agora"
          detail={`Cobrado hoje: ${total}`}
          loading={pending}
          onPress={() => onSubscribe(selected, false)}
          accessibilityLabel={`Assinar agora no plano ${planWord}, cobrado hoje ${total}`}
        />
        {trialEligible ? (
          <TrialButton
            label={`Testar ${TRIAL_DAYS} dias grátis`}
            detail={`Primeira cobrança em ${firstChargeLabel()}: ${total}`}
            disabled={pending}
            onPress={() => onSubscribe(selected, true)}
            accessibilityLabel={`Testar ${TRIAL_DAYS} dias grátis no plano ${planWord}, primeira cobrança em ${firstChargeLabel()}`}
          />
        ) : null}
        <Text className="text-center font-sans text-xs text-neutral-500">{reassurance}</Text>
        {legalUrls.subscriptionUrl ? (
          <Pressable
            onPress={() => void Linking.openURL(legalUrls.subscriptionUrl as string)}
            accessibilityRole="link"
            accessibilityLabel="Ler sobre assinatura, cancelamento e reembolso"
            hitSlop={8}
            className="min-h-[44px] items-center justify-center"
          >
            <Text className="font-sans-medium text-xs text-neutral-500 underline">
              Assinatura, cancelamento e reembolso
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View className="gap-3 rounded-3xl bg-surface p-5">
        {BENEFITS.map((benefit) => (
          <View key={benefit} className="flex-row items-start gap-3">
            <View className="mt-0.5 h-5 w-5 items-center justify-center rounded-full bg-primary-400">
              <Check size={12} color={dark.black} strokeWidth={3} />
            </View>
            <Text className="flex-1 font-sans-medium text-sm text-neutral-700">{benefit}</Text>
          </View>
        ))}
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
