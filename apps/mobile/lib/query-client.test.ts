import { describe, expect, test } from "@jest/globals";
import { QueryClient } from "@tanstack/react-query";
import { clearCacheOnSignOut } from "./query-client";

describe("clearCacheOnSignOut", () => {
  test("SIGNED_OUT apaga o cache (a assinatura de quem saiu não vaza para o próximo)", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
    qc.setQueryData(["billing", "subscription"], { plan: "pro" });
    clearCacheOnSignOut(qc, "SIGNED_OUT");
    expect(qc.getQueryData(["billing", "subscription"])).toBeUndefined();
  });

  test("outros eventos mantêm o cache", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
    qc.setQueryData(["billing", "subscription"], { plan: "pro" });
    clearCacheOnSignOut(qc, "TOKEN_REFRESHED");
    expect(qc.getQueryData(["billing", "subscription"])).toEqual({ plan: "pro" });
  });
});
