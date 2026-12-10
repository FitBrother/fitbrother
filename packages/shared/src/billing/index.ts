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

const MONTHS_PT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/** Date of the first charge for a trial that starts at `from`, as "16 dez". */
export function firstChargeLabel(from: Date = new Date(), days: number = TRIAL_DAYS): string {
  const due = new Date(from.getTime());
  due.setDate(due.getDate() + days);
  return `${due.getDate()} ${MONTHS_PT[due.getMonth()]}`;
}

/** Desconto do anual sobre 12x o mensal, em % inteiro (44). */
export function annualSavingsPercent(): number {
  return Math.round((1 - PLAN_PRICES.year.totalBRL / (PLAN_PRICES.month.totalBRL * 12)) * 100);
}
