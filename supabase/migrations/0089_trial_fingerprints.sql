-- Um trial por cartão: fingerprint (Stripe) de todo cartão que já começou um
-- trial. Sobrevive à exclusão da conta de propósito — é justamente o caso de
-- quem apaga a conta e cria outra pra ganhar mais 7 dias. Por isso a FK vira
-- NULL em vez de cascatear; o webhook trata NULL como "outro dono".
-- service_role only (sem policy), mesmo molde de stripe_events.
CREATE TABLE public.trial_fingerprints (
  fingerprint   text PRIMARY KEY,
  first_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.trial_fingerprints ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.trial_fingerprints FROM anon, authenticated;
