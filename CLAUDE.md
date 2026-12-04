# CLAUDE.md — Fitbrother

App de nutrição com IA. Usuário registra refeições em **linguagem natural** (texto ou áudio, no app ou via WhatsApp); IA transcreve, extrai macros e sincroniza tudo em tempo real. Gamificação estilo Duolingo (streaks, amigos, ranking).

---

## Antes de codar, leia

- **`FEATURES.md`** — produto, schema do banco, fluxos, regras de negócio (Fase 1 / M0–M6). Fonte de verdade do backend.
- **`DESIGN_SYSTEM.md`** — tokens visuais, componentes base e do domínio nutricional. Fonte de verdade da UI.
- **`apps/mobile/tailwind.config.ts`** — implementação dos tokens de cor/tipo/espaço. Tem que bater com o DESIGN_SYSTEM.
- **`docs/PLAN.md`** — roadmap único por milestone (M0–M9) com critério de "feito" e Status de cada entrega. Inclui a Fase 2 (M7–M9: rede social).

Se este `CLAUDE.md` conflitar com um dos docs acima, **o doc específico vence** — abrir PR para alinhar.

---

## Stack

React Native · Expo · TypeScript · NativeWind v4 · Tailwind v3 · Supabase (Postgres + Auth + Realtime + Storage) · Node.js + Fastify · OpenAI Whisper · Gemini 1.5 Flash *ou* GPT-4o mini · WhatsApp Cloud API · Expo Push · Sentry.

---

## Regras de ouro — UI / React Native

1. **Tipografia: nunca `font-medium`/`font-semibold`/`font-bold`.** Em RN, esses utilitários só trocam `fontWeight` e não carregam a Plus Jakarta Sans no peso certo. Sempre use a família:
   - `font-sans` (400) · `font-sans-medium` (500) · `font-sans-semibold` (600) · `font-sans-bold` (700) · `font-sans-extrabold` (800).
2. **Números → `tabular-nums`.** Todo valor numérico (kcal, gramas, streak, contagem) leva `style={{ fontVariant: ["tabular-nums"] }}`.
3. **Cores via token, nunca hex inline em JSX.** Exceção: SVG/Skia/Reanimated importando de `lib/colors.ts`.
4. **Hit target 44×44 pt** em qualquer Pressable. Use `min-w-[44px] min-h-[44px]` ou `hitSlop`.
5. **`accessibilityLabel` obrigatório** em icon-only buttons; `accessibilityRole` em interativos.
6. **Sombras:** iOS via `style` + Android via `elevation`. Sempre via `Platform.select` (ver `components/Card.tsx`).
7. **Dark mode por token, nunca `dark:`.** Cores vêm das variáveis de `lib/theme/palette.ts` (DESIGN_SYSTEM §10): fundo de card é `bg-surface` (não `bg-white`), texto sobre `bg-neutral-900` é `text-on-inverse`. `colors` do JS se lê no render, nunca em constante de módulo.
8. **Ícones:** `lucide-react-native` apenas. Não usar `@expo/vector-icons` em código novo.
9. **Sem tags HTML** (`<div>`, `<h1>`). Use `View`, `Text`, `Pressable`.
10. **Loading = skeleton, nunca `ActivityIndicator` solto pra carregar uma seção/tela.** Componha com `<SkeletonBlock>` / `<SkeletonText>` / `<SkeletonCircle>` (`components/Skeleton.tsx`, DESIGN_SYSTEM §12.11) num componente `components/domain/<Tela>Skeleton.tsx` que espelha o shape real da tela (mesmos cards, mesmas alturas) — ver `ProfileSkeleton.tsx`/`MealEditSkeleton.tsx` como referência. `ActivityIndicator` só vale dentro de um `Button` (`loading` prop) ou outra ação pontual já em andamento, nunca como placeholder de tela/seção carregando.

---

## Regras de ouro — Backend / dados

1. **RLS sempre.** Toda tabela com `user_id` recebe a policy padrão `auth.uid() = user_id` (USING + WITH CHECK). Exceções estão documentadas em `FEATURES.md` §3.5.
2. **Webhooks idempotentes.** Inserir em `wa_messages` com `provider_message_id UNIQUE` **antes** de qualquer side-effect. Conflito → 200 OK e encerra.
3. **Cache de IA antes da chamada.** Whisper → lookup em `transcriptions(audio_hash)`. LLM → lookup em `ai_extractions(input_hash + prompt_version)`. Bumpar `LLM_PROMPT_VERSION` invalida o cache.
4. **Cap de IA por usuário/dia.** Checar `ai_usage` antes de chamar Whisper/LLM. Excedido → `AI_QUOTA_EXCEEDED` → cliente cai em entrada manual.
5. **Nunca template pago automaticamente.** WhatsApp outbound só sai se `profiles.wa_window_expires_at > now()`. Fora da janela, cai em push.
6. **Push sempre, WA aditivo.** Notificações sempre tentam push; WA é enviado em paralelo apenas se a janela estiver aberta.
7. **`meals.total_*` é trigger-based, não generated.** Postgres não permite GENERATED referenciar outra tabela.
8. **Boundary do dia nutricional:** `((consumed_at AT TIME ZONE p.timezone) - (p.day_start_hour || ' hours')::interval)::date`. **Não** usar `current_date` ou `now()::date` para agregação por dia.
9. **`goal_hit` é regra fixa (v1):** `kcal BETWEEN goal_kcal*0.9 AND goal_kcal*1.1 AND protein_g >= goal_protein_g*0.85`.
10. **Histórico append-only** em `anthropometrics` e `nutrition_goals`. Nunca UPDATE — sempre INSERT nova versão.
11. **Soft delete** em `meals`/`meal_items` (`deleted_at`). Filtros padrão devem excluir deletados.
12. **`auth.users` é fonte de identidade.** Toda tabela aplicacional FK para `auth.users.id`, não inventar tabela paralela de usuários.
13. **Tipos canônicos:** `uuid` (PK), `timestamptz` (datas), `numeric(8,2)` (macros), enums Postgres para status.

---

## Pipeline de registro via WhatsApp (resumo)

Ordem **obrigatória** (detalhes em `FEATURES.md` §6):

1. Valida assinatura HMAC do webhook.
2. INSERT idempotente em `wa_messages`.
3. Match `profiles.phone_e164` + checa `ai_usage`.
4. Transcrição (com cache).
5. Extração LLM (com cache).
6. Fuzzy match com `foods` (sobrescreve macros se `verified=true`).
7. Persistência transacional `meals` + `meal_items` + `ai_usage`.
8. Realtime entrega update ao app.
9. Resposta ao usuário via WA; `processed_at = now()`.
10. Async: achievements + notificações.

Falha após passo 5? `processed_at` fica NULL e retry job processa de novo — os caches em 4 e 5 evitam pagar IA duas vezes.

---

## Fluxo: Esqueci minha senha (resumo)

> Ainda não implementado. Ao construir, seguir este padrão — spec detalhada deve virar uma subseção nova em `FEATURES.md` (ex. §4.6, no mesmo molde de §4.5 Verificação de Telefone).

1. Tela `apps/mobile/app/(auth)/forgot-password.tsx`: usuário informa e-mail (`Input`, mesmo padrão de `sign-in.tsx`).
2. `supabase.auth.resetPasswordForEmail(email, { redirectTo: <deep link> })` — reaproveitar o mecanismo de deep link já usado em `lib/oauth.ts` / `lib/supabase.ts` (`detectSessionInUrl`).
3. Erros traduzidos via `friendlyAuthError` (`lib/errors.ts`); mapear novos códigos de recovery ali junto de `over_email_send_rate_limit` (já existente).
4. Link do e-mail abre `apps/mobile/app/(auth)/reset-password.tsx` (nova tela): sessão de recovery chega via `onAuthStateChange` / `useAuthSession`.
5. Nova senha com `PasswordInput` + `passwordStrength` (mesmo mínimo de `SignupBlock.tsx`, strength ≥ 2) → `supabase.auth.updateUser({ password })`.
6. Sucesso → navega para o app autenticado; falha → Error Banner padrão (`DESIGN_SYSTEM.md` §11.5).

**UI (tokens e componentes já existentes, não inventar novos):**
- Componentes: `Input`, `PasswordInput`, `Button` (`variant="primary"`, com `loading`), Error Banner (`bg-danger-50` / `border-danger-600` / texto `text-danger-500`), Password Strength Bar (§11.7) na tela de nova senha.
- Tipografia: `font-display-semibold` no título da tela, `font-sans-medium` em labels/erros — nunca `font-medium`/`font-semibold`/`font-bold`.
- Cores: borda do input `neutral-200` → `primary-400` (foco) → `danger-500` (erro); CTA em `primary-400`; força de senha fraca/média/forte em `danger-500`/`warning-500`/`success-500`.
- Sem tela de cadastro separada nesse fluxo — cadastro de e-mail/senha continua isolado em `SignupBlock.tsx` (onboarding); "esqueci senha" é um fluxo próprio dentro de `(auth)`.

---

## Convenções

### Estrutura de pastas (monorepo npm workspaces)
```
apps/mobile/                  # Expo Router app (React Native)
  app/                        # rotas (auth, onboarding, (app) screens)
  components/                 # Componentes base (Button, Input, Card, ...)
  components/domain/          # Componentes do domínio (ProgressRing, MealCard, ...)
  lib/                        # utils, clients, hooks
  lib/supabase.ts             # client + helpers
  lib/colors.ts               # mirror JS dos tokens Tailwind (SVG/Reanimated)
  lib/motion.ts               # constantes de duration/easing
  tailwind.config.ts          # tokens (espelha DESIGN_SYSTEM)
apps/server/                  # Backend Fastify + pg-boss workers
  src/{routes,services,workers,lib}/
packages/shared/              # zod schemas, LLMProvider, prompt-version
packages/db-types/            # tipos gerados do Postgres
supabase/migrations/          # SQL versionado
```

### Imports
- Alias `@/` aponta para a raiz do projeto Expo.
- Tipos do Supabase gerados via `npm run db:types` → `packages/db-types/`.

### Naming
- Tabelas: `snake_case`, plural (`meals`, `nutrition_goals`).
- Enums Postgres: `snake_case` (`activity_level`, `meal_type`).
- Componentes RN: `PascalCase` (`MealCard.tsx`).
- Hooks: `useCamelCase` (`useDailySummary`).
- Server routes: kebab em path (`/webhooks/whatsapp`).

### Git
- Não commitar `.env*`. `.env.example` fica versionado.
- Migrations imutáveis após merge: nova mudança = nova migration.

### Git / PR workflow (humanos e agentes de IA)

**Idioma:** commits, nomes de branch, títulos/descrições de PR e comentários de código são **sempre em inglês**. Docs e conversa continuam em pt-BR.

**Branches** — `<type>/<kebab-case-summary>`, autoexplicativa, em inglês, ≤ 50 caracteres, sem datas/iniciais/números soltos:
- `type` ∈ `feat` · `fix` · `refactor` · `perf` · `docs` · `test` · `chore` · `ci` · `build` · `infra`.
- Bom: `feat/food-autocomplete-meal-edit`, `fix/streak-realtime-invalidation`. Ruim: `juan-teste`, `fix/bug`, `feat/novo-fluxo`, `wip`.
- Sempre criada a partir de `dev` atualizada.

**Commits** — Conventional Commits em inglês: `type(scope): imperative summary` (≤ 72 chars, sem ponto final). Corpo só quando explicar o *porquê*. Sem co-author de agente.

**Comentários no código** — o código deve se explicar por nomes e estrutura. Comentário só quando estritamente necessário (invariante não óbvia, workaround, motivo de uma decisão): **1 linha, em inglês**. Nunca bloco explicativo de várias linhas, nunca comentar o óbvio nem narrar o que o código faz.

**Fluxo de merge** — sempre nesta ordem, **sempre via PR e squash merge**:
1. `feat/…` → PR para `dev` (squash).
2. `dev` → PR para `main` (squash). `main` não recebe PR de nenhuma outra branch.

Proibido: push direto em `main`, merge local em `main`/`dev`, `--force` em `main`/`dev`, abrir PR de feature direto para `main`. Título do PR = mensagem do squash, então segue o formato de commit. Descrição do PR em inglês usando `.github/pull_request_template.md`.

---

## Comandos do projeto

> Placeholder — preencher quando `package.json` e `supabase/` existirem.

```bash
# Mobile
npm run dev               # expo start
npm run ios | android
npm run typecheck
npm run lint

# Backend
npm run dev:server        # fastify watch
npm run build:server

# Supabase
supabase start            # banco local
supabase migration new <slug>
supabase db reset         # aplica migrations no local
supabase gen types typescript --local > lib/database.types.ts
```

---

## O que **não** fazer sem perguntar

- Mudar schema em produção sem migration revisada.
- Habilitar envio de template pago do WhatsApp.
- Desativar RLS em qualquer tabela.
- Adicionar dependência pesada (animação, navegação, estado) sem alinhar — preferimos as escolhas já fixadas (`reanimated`, `expo-router`, contexto/Zustand minimal).
- Subir `service_role` key para o cliente.
- Excluir dados de usuário sem passar pelo fluxo de §7.4 (LGPD).

---

*Mantenha este arquivo curto. Detalhes ficam em `FEATURES.md` e `DESIGN_SYSTEM.md`.*
