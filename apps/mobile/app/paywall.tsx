import { Redirect, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { firstNameOf } from "@fitbrother/shared";
import { useEffect } from "react";
import { PaywallFrame } from "@/components/domain/PaywallFrame";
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
  // The paywall lives outside (app), so it has no ProfileProvider to read the name from.
  const firstName = useQuery({
    queryKey: ["paywall", "first-name", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", userId!)
        .maybeSingle();
      return firstNameOf(data?.full_name);
    },
  }).data;

  useEffect(() => {
    if (isPro) router.replace("/(app)");
  }, [isPro, router]);

  if (session.status === "signed_out") return <Redirect href="/(auth)/welcome" />;

  if (session.status !== "signed_in" || subscription.isLoading || isPro) {
    return (
      <PaywallFrame>
        <PaywallSkeleton />
      </PaywallFrame>
    );
  }

  return (
    <PaywallFrame>
      <PlanChoice
        pending={pending}
        onSubscribe={(interval, trial) => void startCheckout(interval, trial)}
        subtitle={
          trialEligible
            ? "Experimente tudo por 7 dias grátis e escolha o plano que cabe na sua rotina."
            : "Sua assinatura não está ativa. Escolha um plano para continuar registrando."
        }
        secondaryLabel="Sair da conta"
        secondaryDisabled={pending}
        onSecondary={() => void supabase.auth.signOut()}
        trialEligible={trialEligible}
        firstName={firstName}
      />
    </PaywallFrame>
  );
}
