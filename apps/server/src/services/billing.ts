import type {
  BillingInterval,
  CheckoutResponse,
  CheckoutUi,
  SubscriptionResponse,
} from "@fitbrother/shared";
import type Stripe from "stripe";
import { env } from "../lib/env.js";
import { Sentry } from "../lib/sentry.js";
import { stripeClient } from "../lib/stripe.js";
import { supabaseService } from "../lib/supabase.js";
import { BillingError } from "./billing-status.js";
import { checkoutBranding } from "./checkout-branding.js";

export type BillingRow = {
  plan: "free" | "pro";
  status: "active" | "past_due" | "canceled" | "trialing";
  stripe_customer_id: string | null;
  provider_subscription_id: string | null;
  current_period_end: string | null;
};

export type BillingStore = {
  getRow(userId: string): Promise<BillingRow | null>;
  saveCustomerId(userId: string, customerId: string): Promise<void>;
};

export type BillingDeps = { stripe: Stripe; store: BillingStore };

const COLUMNS = "plan, status, stripe_customer_id, provider_subscription_id, current_period_end";

function supabaseBillingStore(): BillingStore {
  return {
    async getRow(userId) {
      const { data, error } = await supabaseService()
        .from("subscriptions")
        .select(COLUMNS)
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data as BillingRow | null) ?? null;
    },
    async saveCustomerId(userId, customerId) {
      const admin = supabaseService();
      const { data, error } = await admin
        .from("subscriptions")
        .update({ stripe_customer_id: customerId })
        .eq("user_id", userId)
        .select("user_id");
      if (error) throw new Error(error.message);
      if (data && data.length > 0) return;
      const { error: insertError } = await admin
        .from("subscriptions")
        .insert({ user_id: userId, stripe_customer_id: customerId });
      if (insertError) throw new Error(insertError.message);
    },
  };
}

export function defaultBillingDeps(): BillingDeps {
  return { stripe: stripeClient(), store: supabaseBillingStore() };
}

const LIVE_STATUSES = new Set<string>(["active", "trialing", "past_due"]);

/** Um trial por conta; o por cartão fica no webhook (`enforceOneTrialPerCard`). */
function isTrialEligible(row: { provider_subscription_id: string | null } | null): boolean {
  return env.STRIPE_TRIAL_DAYS > 0 && !row?.provider_subscription_id;
}

function priceFor(interval: BillingInterval): string {
  const price = interval === "year" ? env.STRIPE_PRICE_ANNUAL : env.STRIPE_PRICE_MONTHLY;
  if (!price) throw new BillingError("billing_not_configured");
  return price;
}

async function listSubscriptionsOrNull(
  stripe: Stripe,
  customerId: string,
): Promise<Stripe.Subscription[] | null> {
  try {
    const page = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 10,
    });
    return page.data;
  } catch (err) {
    if (isResourceMissing(err)) return null;
    throw err;
  }
}

export async function createCheckout(
  userId: string,
  email: string | null,
  interval: BillingInterval,
  ui: CheckoutUi,
  deps: BillingDeps = defaultBillingDeps(),
  wantsTrial = true,
): Promise<CheckoutResponse> {
  const row = await deps.store.getRow(userId);
  if (row?.plan === "pro") {
    throw new BillingError("already_subscribed");
  }
  const price = priceFor(interval);

  let customerId = row?.stripe_customer_id ?? null;
  if (customerId) {
    // A customer id from another Stripe account no longer exists: create a fresh one.
    const existing = await listSubscriptionsOrNull(deps.stripe, customerId);
    if (!existing) {
      customerId = null;
    } else if (existing.some((sub) => LIVE_STATUSES.has(sub.status))) {
      throw new BillingError("already_subscribed");
    }
  }
  if (!customerId) {
    const customer = await deps.stripe.customers.create({
      ...(email ? { email } : {}),
      metadata: { user_id: userId },
    });
    customerId = customer.id;
    await deps.store.saveCustomerId(userId, customerId);
  }

  const trialDays = env.STRIPE_TRIAL_DAYS;
  const eligibleForTrial = wantsTrial && isTrialEligible(row);

  const common: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    billing_address_collection: "auto",
    phone_number_collection: { enabled: false },
    automatic_tax: { enabled: false },
    allow_promotion_codes: false,
    payment_method_collection: "always",
    locale: "pt-BR",
    submit_type: "auto",
    customer: customerId,
    client_reference_id: userId,
    metadata: { user_id: userId },
    line_items: [{ price, quantity: 1 }],
    subscription_data: {
      metadata: { user_id: userId },
      ...(eligibleForTrial ? { trial_period_days: trialDays } : {}),
    },
  };

  if (ui === "embedded") {
    const session = await deps.stripe.checkout.sessions.create({
      ...common,
      ui_mode: "embedded_page",
      branding_settings: checkoutBranding("embedded"),
      integration_identifier: "embedded_web_app_0001",
      origin_context: "web",
      return_url: `${env.APP_URL}/billing-return?session_id={CHECKOUT_SESSION_ID}`,
      redirect_on_completion: "always",
    });
    if (!session.client_secret) throw new Error("stripe_checkout_without_client_secret");
    return { client_secret: session.client_secret };
  }

  const session = await deps.stripe.checkout.sessions.create({
    ...common,
    ui_mode: "hosted_page",
    branding_settings: checkoutBranding("hosted"),
    integration_identifier: "hosted_mobile_app_0001",
    origin_context: "mobile_app",
    success_url: `${env.APP_URL}/billing-return?status=success`,
    cancel_url: `${env.APP_URL}/billing-return?status=cancel`,
  });
  if (!session.url) throw new Error("stripe_checkout_without_url");
  return { url: session.url };
}

export async function createPortalUrl(
  userId: string,
  deps: BillingDeps = defaultBillingDeps(),
): Promise<string> {
  const row = await deps.store.getRow(userId);
  if (!row?.stripe_customer_id) throw new BillingError("no_customer");
  try {
    const session = await deps.stripe.billingPortal.sessions.create({
      customer: row.stripe_customer_id,
      return_url: `${env.APP_URL}/billing-return?status=portal`,
    });
    return session.url;
  } catch (err) {
    if (isResourceMissing(err)) throw new BillingError("no_customer");
    throw err;
  }
}

export async function getSubscription(
  userId: string,
  deps?: Partial<BillingDeps>,
): Promise<SubscriptionResponse> {
  const store = deps?.store ?? supabaseBillingStore();
  const row = await store.getRow(userId);
  if (!row)
    return {
      plan: "free",
      status: "active",
      current_period_end: null,
      has_customer: false,
      trial_eligible: isTrialEligible(null),
    };
  return {
    plan: row.plan,
    status: row.status,
    current_period_end: row.current_period_end,
    has_customer: Boolean(row.stripe_customer_id),
    trial_eligible: isTrialEligible(row),
  };
}

function isResourceMissing(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { code?: unknown }).code === "resource_missing"
  );
}

export async function cancelUserSubscription(
  userId: string,
  deps?: Partial<BillingDeps>,
): Promise<void> {
  const store = deps?.store ?? supabaseBillingStore();
  const row = await store.getRow(userId);
  if (!row?.provider_subscription_id || !row.stripe_customer_id) return;
  const cancel = async () => {
    const stripe = deps?.stripe ?? stripeClient();
    await stripe.subscriptions.cancel(row.provider_subscription_id!);
  };
  if (row.plan === "pro") {
    try {
      await cancel();
    } catch (err) {
      if (!isResourceMissing(err)) throw err;
    }
    return;
  }
  try {
    await cancel();
  } catch (err) {
    if (isResourceMissing(err)) return;
    const code = (err as { code?: unknown } | null)?.code;
    console.warn(
      "billing: best-effort subscription cancel failed",
      typeof code === "string" ? code : "unknown",
    );
    Sentry.captureException(err);
  }
}
