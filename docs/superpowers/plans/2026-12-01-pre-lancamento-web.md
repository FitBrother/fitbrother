# Pré-lançamento web Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hard paywall com trial de 7 dias e um trial por cartão, recorte circular do avatar e tela de revisão de refeição mais informativa.

**Architecture:** Anti-abuso vive no webhook do Stripe (`syncSubscription`), com uma tabela-livro-razão `trial_fingerprints` só de service role. O gate é um redirect no `GuardedStack` de `(app)/_layout.tsx` para uma rota `/paywall` que reusa o `PlanChoice` redesenhado. Recorte = modal RN com gesture-handler/reanimated + `manipulateAsync`. Revisão = componentes novos só no estado `review_required` de `meal/[id]/index.tsx`.

**Tech Stack:** Expo Router, NativeWind, reanimated 4, gesture-handler 2, expo-image-manipulator, Fastify + Stripe SDK, Supabase Postgres, vitest (server), jest (mobile).

**Spec:** `docs/superpowers/specs/2026-12-01-pre-lancamento-web-design.md`

## Global Constraints

- Preços: mensal R$ 30; anual R$ 240 exibido como "R$ 20/mês"; selo "Economize 33%"; trial 7 dias.
- Regras de ouro de UI do `CLAUDE.md`: só `font-sans-*`/`font-display-*`, `tabular-nums` em números, cores via token, hit target 44pt, `accessibilityLabel`/`Role`, sem `dark:`, ícones `lucide-react-native`, skeleton em vez de `ActivityIndicator` solto.
- Sem dependência nova.
- Migrations imutáveis: nova migration `0089_trial_fingerprints.sql`.
- RLS ligada em tabela nova.

## Review Focus

- Conta excluída e recriada com o mesmo cartão → trial encerrado (ledger sobrevive; `first_user_id` vira NULL e conta como "outro dono").
- Mesmo usuário recebendo `checkout.session.completed` e `customer.subscription.created` do mesmo trial → não encerra o próprio trial (idempotente por dono).
- Assinatura sem `default_payment_method` (raro, mas o Stripe permite) → não quebra o webhook, só não checa.
- Usuário `past_due` → continua dentro do app (gate checa `plan === "pro"`, não `status`).
- Foto muito pequena ou panorâmica no recorte → zoom mínimo cobre o círculo, nunca sobra área vazia, recorte nunca sai dos limites da imagem.

---

### Task 1: Ledger `trial_fingerprints`

**Files:**
- Create: `supabase/migrations/0089_trial_fingerprints.sql`

**Interfaces:**
- Produces: tabela `public.trial_fingerprints(fingerprint text PRIMARY KEY, first_user_id uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now())`.

- [ ] **Step 1:** Escrever a migration: tabela acima, `ENABLE ROW LEVEL SECURITY`, sem policies, `REVOKE ALL ... FROM anon, authenticated` (mesmo molde de `stripe_events` em `0080`). Comentário explicando por que sobrevive à exclusão de conta.
- [ ] **Step 2:** `supabase db reset` → aplica sem erro; `npm run db:types` (ou comando equivalente do projeto) regenera os tipos.
- [ ] **Step 3:** Commit `feat(billing): ledger de fingerprints de cartão que já usaram trial`.

### Task 2: Um trial por cartão no webhook

**Files:**
- Modify: `apps/server/src/services/stripe-webhook.ts`
- Test: `apps/server/src/services/stripe-webhook.test.ts` (criar se não existir; deps fake no molde de `routes/stripe-webhook.test.ts`)

**Interfaces:**
- Consumes: tabela da Task 1.
- Produces em `WebhookDeps`:
  - `claimTrialFingerprint(fingerprint: string, userId: string): Promise<"claimed" | "owned" | "taken">` — insert `ON CONFLICT DO NOTHING`; se conflitou, `owned` quando `first_user_id === userId`, senão `taken` (inclui NULL).
  - `endTrialNow(subscriptionId: string): Promise<void>` — `stripe.subscriptions.update(id, { trial_end: "now" })`.
  - `retrieveSubscription` passa a usar `expand: ["default_payment_method"]`.

- [ ] **Step 1: Testes que falham** (`describe("trial por cartão")`):
  - `sub trialing com cartão novo → claim "claimed", endTrialNow não chamado`
  - `sub trialing com cartão "taken" → endTrialNow("sub_1") chamado uma vez`
  - `sub trialing com cartão "owned" → endTrialNow não chamado`
  - `sub trialing sem default_payment_method → nenhum claim, evento "processed"`
  - `sub active → claimTrialFingerprint não chamado`
- [ ] **Step 2:** `npm run test -w apps/server -- stripe-webhook` → FAIL.
- [ ] **Step 3:** Em `syncSubscription`, depois de resolver `userId` e antes de `applySubscription`: se `sub?.status === "trialing"` e `default_payment_method` expandido tem `card.fingerprint`, chamar `claimTrialFingerprint`; `taken` → `endTrialNow` e log `stripe_trial_reused` (console.warn + Sentry breadcrumb, mesmo molde de `stripe_webhook_user_not_found`). O `applySubscription` segue com o status recebido; o `customer.subscription.updated` que o Stripe dispara depois corrige para `active`.
- [ ] **Step 4:** Testes passam; `npm run typecheck -w apps/server`.
- [ ] **Step 5:** Commit `feat(billing): encerra o trial quando o cartão já usou um`.

### Task 3: Preços compartilhados + `PlanChoice` redesenhado

**Files:**
- Modify: `packages/shared/src/` (novo `billing.ts` exportado no index, ou junto do `BillingInterval` existente)
- Modify: `apps/mobile/components/domain/PlanChoice.tsx`
- Test: `apps/mobile/components/domain/PlanChoice.test.tsx`

**Interfaces:**
- Produces: `PLAN_PRICES: Record<BillingInterval, { totalBRL: number; monthlyBRL: number }>` = `{ month: { totalBRL: 30, monthlyBRL: 30 }, year: { totalBRL: 240, monthlyBRL: 20 } }`; `TRIAL_DAYS = 7`.
- Produces: `PlanChoice` props `{ pending: boolean; onSubscribe(interval: BillingInterval): void; secondaryLabel?: string; onSecondary?: () => void }` — secundário vira opcional (perfil/paywall usam "Sair da conta" ou nada).

- [ ] **Step 1: Testes que falham:**
  - `anual vem selecionado e mostra "R$ 20/mês" e "Economize 33%"`
  - `tocar em mensal e no CTA chama onSubscribe("month")`
  - `CTA diz "Começar 7 dias grátis"`
  - `sem secondaryLabel não renderiza botão secundário`
- [ ] **Step 2:** `npm test -w apps/mobile -- PlanChoice` → FAIL.
- [ ] **Step 3:** Implementar: dois cards `Pressable` (`accessibilityRole="radio"`, `accessibilityState.checked`), selecionado com borda `primary-400` e fundo `primary-50`; anual com selo; lista de 4 benefícios com ícone `Check`; linha "7 dias grátis · cancele quando quiser · nada é cobrado hoje"; CTA `Button` `size="lg"` com `loading={pending}`. Preço formatado com `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })`.
- [ ] **Step 4:** Testes passam; typecheck.
- [ ] **Step 5:** Commit `feat(paywall): cards de plano com preço, benefícios e trial`.

### Task 4: Hard paywall (gate)

**Files:**
- Create: `apps/mobile/app/paywall.tsx`
- Modify: `apps/mobile/app/(app)/_layout.tsx`, `apps/mobile/components/onboarding/blocks/PaywallBlock.tsx`, `apps/mobile/app/(app)/profile.tsx`, `apps/mobile/app/billing-return.tsx` (se redireciona para lugar que agora é gateado)
- Test: `apps/mobile/lib/billing-gate.test.ts`

**Interfaces:**
- Consumes: `PlanChoice` da Task 3, `useSubscription`, `useBillingActions`.
- Produces: `needsPaywall(sub: SubscriptionResponse | undefined, isLoading: boolean): boolean` em `apps/mobile/lib/billing-gate.ts` — `false` enquanto carrega, `true` se `plan !== "pro"`.

- [ ] **Step 1: Testes que falham:** `carregando → false`; `free → true`; `pro trialing → false`; `pro past_due → false`.
- [ ] **Step 2:** FAIL; implementar `needsPaywall`; PASS.
- [ ] **Step 3:** `GuardedStack`: após `state.status === "ready"`, se `needsPaywall` → `<Redirect href="/paywall" />`; enquanto a assinatura carrega, `HomeSkeleton` (mesmo do loading de perfil).
- [ ] **Step 4:** `app/paywall.tsx`: `SafeAreaView` + título "Fitbrother Premium" + `PlanChoice` + link "Sair da conta" (`supabase.auth.signOut`). Se virar pro (realtime), `router.replace("/(app)")`. Loading → `PaywallSkeleton`.
- [ ] **Step 5:** `PaywallBlock`: remover `secondaryLabel`/`onSecondary`. Perfil: remover o fluxo de `PlanChoice` (todo usuário dentro do app é pro) e manter só "Gerenciar assinatura" → portal.
- [ ] **Step 6:** `npm run typecheck && npm test -w apps/mobile`; commit `feat(paywall): hard paywall bloqueia o app sem assinatura`.

### Task 5: Recorte do avatar

**Files:**
- Create: `apps/mobile/lib/media/crop.ts`, `apps/mobile/components/domain/AvatarCropper.tsx`
- Modify: `apps/mobile/app/(app)/profile.tsx` (`chooseAvatar`), `apps/mobile/components/onboarding/blocks/IdentityBlock.tsx`
- Test: `apps/mobile/lib/media/crop.test.ts`

**Interfaces:**
- Produces: `cropRect(args: { imageW: number; imageH: number; viewport: number; scale: number; tx: number; ty: number }): { originX: number; originY: number; width: number; height: number }` — converte o estado do gesto (imagem renderizada em "cover" no quadrado `viewport`, depois `scale`/translate) para pixels da imagem original, clampado aos limites.
- Produces: `minScale = 1` (cover), `maxScale = 4`; `clampTranslate(scale, imageW, imageH, viewport): { maxX: number; maxY: number }`.
- Produces: `<AvatarCropper uri visible onCancel onConfirm(croppedUri: string) />` — chama `manipulateAsync(uri, [{ crop }, { resize: { width: 512 } }], { compress: 0.82, format: JPEG })`.

- [ ] **Step 1: Testes que falham** (`crop.test.ts`):
  - `imagem 1000x500, scale 1, sem translate → { originX: 250, originY: 0, width: 500, height: 500 }`
  - `imagem 1000x1000, scale 2, sem translate → centro 500x500 (origin 250,250)`
  - `translate além do limite é clampado (origin nunca < 0 nem width+origin > imageW)`
  - `clampTranslate em scale 1 numa imagem quadrada → maxX = maxY = 0`
- [ ] **Step 2:** FAIL → implementar `crop.ts` → PASS.
- [ ] **Step 3:** `AvatarCropper`: modal full-screen fundo `neutral-900`, quadrado do tamanho da largura (máx 360), imagem `Animated.Image` com `Gesture.Simultaneous(pan, pinch)`, máscara circular (overlay com borda), botões −/+ (`accessibilityLabel` "Diminuir zoom"/"Aumentar zoom"), "Cancelar" e "Usar foto" (`Button` com `loading`). Tamanho original via `Image.getSize`.
- [ ] **Step 4:** Perfil e `IdentityBlock`: picker com `allowsEditing: false` → abre `AvatarCropper` → `onConfirm` segue o upload existente (perfil remove o `resize` duplicado).
- [ ] **Step 5:** typecheck + testes; commit `feat(avatar): tela de recorte circular antes do upload`.

### Task 6: Revisão de refeição

**Files:**
- Create: `apps/mobile/components/domain/MealReviewSummary.tsx`, `apps/mobile/lib/meals/day-impact.ts`
- Modify: `apps/mobile/app/(app)/meal/[id]/index.tsx`, `apps/mobile/components/domain/MealItemRowSwipeable.tsx` (prop `detailed?: boolean`)
- Test: `apps/mobile/lib/meals/day-impact.test.ts`, `apps/mobile/components/domain/MealReviewSummary.test.tsx`

**Interfaces:**
- Produces: `dayImpact(mealKcal: number, dayKcal: number, goalKcal: number | null): { percentOfGoal: number; remainingKcal: number } | null` — `null` sem meta; `dayKcal` já inclui a refeição; `remainingKcal` pode ser negativo.
- Produces: `<MealReviewSummary meal={MealResponse} impact={ReturnType<typeof dayImpact>} />`.

- [ ] **Step 1: Testes que falham:**
  - `dayImpact(640, 1200, 2000) → { percentOfGoal: 32, remainingKcal: 800 }`
  - `dayImpact(500, 2300, 2000) → remainingKcal: -300`
  - `dayImpact(500, 500, null) → null`
  - `MealReviewSummary mostra "Você disse", o raw_input, "Almoço · 12:40" e "3 itens identificados"`
  - `MealReviewSummary sem raw_input (manual) não mostra "Você disse"`
- [ ] **Step 2:** FAIL → implementar → PASS.
- [ ] **Step 3:** Na tela, quando `review_required`: `MealReviewSummary` acima do card de kcal, linha de impacto ("32% da sua meta de hoje · restam 800 kcal" / "passa 300 kcal da meta") usando `useDailySummary` + `useNutritionGoals` do dia `day`; itens com `detailed` (quantidade em destaque, P/C/G por item, aviso "quantidade estimada" quando `density_assumed`, toque → edição); rodapé fixo com "Corrigir" (outline → edit) e "Está certo" (primary → `handleConfirm`).
- [ ] **Step 4:** typecheck + testes; commit `feat(meal): revisão mostra o que foi dito, itens e impacto no dia`.

### Task 7: Verificação na web mobile

- [ ] Subir o app (skill `run-app`), viewport mobile, logar com o usuário de teste.
- [ ] Usuário free → cai no `/paywall`; layout dos cards ok em 375px; checkout abre (modo teste do Stripe).
- [ ] Recorte: escolher foto panorâmica, arrastar/zoom, salvar → avatar circular certo.
- [ ] Refeição em revisão: informações aparecem; "Está certo" confirma.
- [ ] `npm run lint && npm run typecheck && npm test`.
