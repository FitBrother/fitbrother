// apps/mobile/lib/query-client.ts
import { QueryClient } from "@tanstack/react-query";

// Single instance shared across the app. RN doesn't have window-focus events
// in the web sense — React Query handles AppState transitions internally when
// `refetchOnWindowFocus` is true (default).
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
    mutations: {
      // Meal POSTs must not auto-retry — would create duplicates from the
      // user's perspective even when client_meal_id deduplicates server-side.
      retry: 0,
    },
  },
});

/**
 * O cache não tem o usuário na chave: num navegador compartilhado, quem entra
 * depois herdaria por até `staleTime` os dados (e a assinatura) de quem saiu —
 * com hard paywall, isso deixaria um free dentro do app ou um pro no paywall.
 */
export function clearCacheOnSignOut(client: QueryClient, event: string): void {
  if (event === "SIGNED_OUT") client.clear();
}
