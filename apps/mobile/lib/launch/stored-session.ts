import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { AUTH_STORAGE_KEY } from "@/lib/supabase";

const WEB_SESSION_KEY = /^sb-.+-auth-token$/;

/** Web reads localStorage synchronously, so the answer is known on the first render; native returns null. */
export function readStoredSessionSync(): boolean | null {
  if (Platform.OS !== "web") return null;
  if (typeof window === "undefined") return false;
  try {
    const { localStorage } = window;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && WEB_SESSION_KEY.test(key) && localStorage.getItem(key)) return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function readStoredSession(): Promise<boolean> {
  try {
    return Boolean(await SecureStore.getItemAsync(AUTH_STORAGE_KEY));
  } catch {
    return false;
  }
}

/** Whether a session token is saved on the device; null while the native keychain is still being read. */
export function useHasStoredSession(): boolean | null {
  const [hasSession, setHasSession] = useState<boolean | null>(readStoredSessionSync);

  useEffect(() => {
    if (hasSession !== null) return;
    let cancelled = false;
    void readStoredSession().then((found) => {
      if (!cancelled) setHasSession(found);
    });
    return () => {
      cancelled = true;
    };
  }, [hasSession]);

  return hasSession;
}
