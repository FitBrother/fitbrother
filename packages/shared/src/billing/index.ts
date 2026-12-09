import type { BillingInterval } from "../schemas.js";

/**
 * Preços exibidos no paywall. A cobrança de verdade vem dos Prices do Stripe
 * (`STRIPE_PRICE_MONTHLY` / `STRIPE_PRICE_ANNUAL`): mudou lá, muda aqui.
 */
export const PLAN_PRICES: Record<BillingInterval, { totalBRL: number; monthlyBRL: number }> = {
  month: { totalBRL: 30, monthlyBRL: 30 },
  year: { totalBRL: 200, monthlyBRL: 16.67 },
};

/** Tem que bater com `STRIPE_TRIAL_DAYS` no servidor. */
export const TRIAL_DAYS = 7;

/** Desconto do anual sobre 12x o mensal, em % inteiro (44). */
export function annualSavingsPercent(): number {
  return Math.round((1 - PLAN_PRICES.year.totalBRL / (PLAN_PRICES.month.totalBRL * 12)) * 100);
}
