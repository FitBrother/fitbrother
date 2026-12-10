import { useEffect, useRef } from "react";
import { PaywallFrame } from "@/components/domain/PaywallFrame";
import { PaywallSkeleton } from "@/components/domain/PaywallSkeleton";
import { PlanChoice } from "@/components/domain/PlanChoice";
import { useBillingActions } from "@/lib/hooks/useBillingActions";
import { useSubscription } from "@/lib/hooks/useSubscription";
import type { OnboardingBlockProps } from "@/lib/onboarding/types";
import { useOnboardingStore } from "@/lib/stores/onboardingStore";
import { firstNameOf } from "@fitbrother/shared";

export function PaywallBlock({ onNext }: OnboardingBlockProps) {
  const subscription = useSubscription();
  const { startCheckout, pending } = useBillingActions();
  const advanced = useRef(false);
  const isPro = subscription.data?.plan === "pro";
  const firstName = firstNameOf(useOnboardingStore((s) => s.full_name));

  useEffect(() => {
    if (isPro && !advanced.current) {
      advanced.current = true;
      onNext();
    }
  }, [isPro, onNext]);

  if (subscription.isLoading || isPro) {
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
        subtitle="Experimente tudo por 7 dias grátis e cancele quando quiser."
        trialEligible={subscription.data?.trial_eligible ?? true}
        firstName={firstName}
      />
    </PaywallFrame>
  );
}
