# Pré-lançamento web — paywall, recorte de avatar, revisão de refeição

Data: 2026-12-01 · Status: aguardando aprovação

## Por quê

A versão web mobile é a primeira que vai ao público, antes das lojas. Começa a
divulgação, então o app precisa (1) cobrar, (2) não ter arestas óbvias no
perfil e (3) dar confiança no registro por IA, que é o coração do produto.

---

## 1. Hard paywall com trial de 7 dias

**Regra de produto (decidida):**
- Mensal R$ 30 · Anual R$ 240 (= R$ 20/mês, "economize 33%"). 7 dias grátis em ambos.
- Sem plano grátis: sem `plan === "pro"` (inclui `trialing` e `past_due`, como o
  mapeamento do Stripe já faz), o usuário não entra no app.
- Um trial por cartão (abordagem A). Celular verificado fica para depois, se
  aparecer abuso.

**Abordagens consideradas para anti-abuso:** A) fingerprint do cartão —
escolhida, zero atrito, contornável com cartão virtual; B) celular verificado
obrigatório — mais forte, mas adiciona passo e custo de SMS; C) A+B.

**Como:**
- *UI* — `PlanChoice` vira dois cards de plano selecionáveis (anual pré-selecionado,
  selo "Economize 33%", "R$ 20/mês · cobrado R$ 240/ano"), lista curta de benefícios
  (registro por texto/áudio/foto com IA, macros automáticos, WhatsApp, streaks e
  amigos), linha de confiança ("7 dias grátis · cancele quando quiser · sem
  cobrança hoje") e um CTA único "Começar 7 dias grátis". Sai o "Continuar grátis".
- *Preços na UI* — constante em `packages/shared` (`PLAN_PRICES`). Fonte real
  continua sendo o Stripe; a constante precisa bater com os Prices. (Minha call:
  evita um endpoint só pra isso; risco de drift é baixo e documentado.)
- *Gate* — guard no `(app)/_layout.tsx`: assinatura carregada e não-pro → redirect
  para uma rota `/paywall` (fora de `(app)`), que reusa o mesmo componente. O
  bloco de onboarding continua existindo e também perde a saída grátis. Perfil
  mantém "Gerenciar assinatura" (portal Stripe).
- *Anti-abuso* — nova tabela `trial_fingerprints (fingerprint text PK,
  first_user_id uuid, created_at)`, RLS ligada sem policies (só service role), não
  apagada com a conta (sem FK cascade — `first_user_id` é `ON DELETE SET NULL`).
  No webhook de `customer.subscription.created` com status `trialing`: lê o
  fingerprint do `default_payment_method`; se já existe para outro usuário →
  `subscriptions.update(id, { trial_end: "now" })` (cobra na hora); senão grava.
  Idempotente (insert `ON CONFLICT DO NOTHING`).

**Fora do código (você faz):** criar o Price anual R$ 240 e ajustar o mensal
R$ 30 no Stripe, setar `STRIPE_PRICE_*` e `STRIPE_TRIAL_DAYS=7` no servidor de
produção, garantir o evento `customer.subscription.created` no webhook.

## 2. Recorte da foto de perfil

O `allowsEditing` do expo-image-picker não faz nada na web. Tela/modal
`AvatarCropper` após escolher a foto: imagem com máscara circular, arrastar e
pinça (`react-native-gesture-handler` + `reanimated`, já no projeto), botões
−/+ de zoom como alternativa acessível, "Cancelar" / "Usar foto". Recorte via
`manipulateAsync` (`crop` → `resize 512`). Usado no perfil e no `IdentityBlock`
do onboarding; o picker passa a ir com `allowsEditing: false` em todas as
plataformas para não recortar duas vezes. Sem dependência nova.

## 3. Refeição aguardando revisão

Objetivo: o usuário bater o olho e saber se a IA entendeu o que ele quis dizer.
Só muda o estado `review_required` de `meal/[id]/index.tsx`:
- **"Você disse"** — `raw_input` em destaque (texto, ou transcrição do áudio),
  para comparar com o que foi extraído.
- **Tipo + horário** — chip "Almoço · 12:40".
- **Itens com contagem** — "4 itens identificados"; em cada linha a quantidade
  vira o destaque ("150 g") e aparecem as macros por item (P/C/G), além de um
  aviso discreto quando `density_assumed` (quantidade estimada pela IA).
  Tocar no item leva para a edição existente.
- **Impacto no dia** — "Isto é 32% da sua meta de hoje · restam 1.140 kcal".
- **Ações** — "Está certo" (confirma) e "Corrigir" (abre a edição), fixos no rodapé.

## Não-objetivos

Lojas/IAP, verificação de celular, preços dinâmicos do Stripe, redesign da tela
de refeição já confirmada, tela de scan por código de barras.

## Ordem

1 → 2 → 3 (o paywall bloqueia o lançamento; os outros dois não).
