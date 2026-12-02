import { Redirect, useRouter } from "expo-router";
import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PaywallSkeleton } from "@/components/domain/PaywallSkeleton";
import { PlanChoice } from "@/components/domain/PlanChoice";
import { useAuthSession } from "@/lib/hooks/useAuthSession";
import { useBillingActions } from "@/lib/hooks/useBillingActions";
import { useSubscription, useSubscriptionRealtime } from "@/lib/hooks/useSubscription";
import { supabase } from "@/lib/supabase";

/**
 * Hard paywall fora de `(app)`: o guard do `(app)/_layout` manda pra cá quem
 * não tem plano pro (trial expirado, cancelou, nunca assinou depois do
 * onboarding). Quando o webhook vira o plano, o realtime leva de volta.
 */
export default function PaywallScreen() {
  const router = useRouter();
  const session = useAuthSession();
  const userId = session.status === "signed_in" ? session.session.user.id : undefined;
  const subscription = useSubscription();
  const { startCheckout, pending } = useBillingActions();
  useSubscriptionRealtime(userId);
  const isPro = subscription.data?.plan === "pro";
  const trialEligible = subscription.data?.trial_eligible ?? true;

  useEffect(() => {
    if (isPro) router.replace("/(app)");
  }, [isPro, router]);

  if (session.status === "signed_out") return <Redirect href="/(auth)/welcome" />;

  if (session.status !== "signed_in" || subscription.isLoading || isPro) {
    return (
      <SafeAreaView className="flex-1 bg-neutral-50">
        <PaywallSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="mx-auto w-full max-w-[560px] flex-1 px-5 py-6">
          <Text className="mt-7 font-display-bold text-3xl text-neutral-900">
            Fitbrother Premium
          </Text>
          <Text className="mb-8 mt-2 font-sans text-base text-neutral-600">
            {trialEligible
              ? "Experimente tudo por 7 dias grátis e escolha o plano que cabe na sua rotina."
              : "Sua assinatura não está ativa. Escolha um plano para continuar registrando."}
          </Text>
          <PlanChoice
            pending={pending}
            onSubscribe={(interval) => void startCheckout(interval)}
            secondaryLabel="Sair da conta"
            secondaryDisabled={pending}
            onSecondary={() => void supabase.auth.signOut()}
            trialEligible={trialEligible}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
