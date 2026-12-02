import type { SubscriptionResponse } from "@fitbrother/shared";

/**
 * Hard paywall: sem plano pro não entra no app. `past_due` continua pro de
 * propósito — o Stripe ainda está tentando cobrar e cancela sozinho se falhar.
 */
export function needsPaywall(sub: SubscriptionResponse | undefined, isLoading: boolean): boolean {
  if (isLoading) return false;
  return sub?.plan !== "pro";
}
