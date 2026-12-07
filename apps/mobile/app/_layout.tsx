import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/inter";
import {
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LaunchScreen } from "@/components/domain/LaunchScreen";
import { clearCacheOnSignOut, queryClient } from "@/lib/query-client";
import { supabase } from "@/lib/supabase";
import { installKeyboardScrollGuard } from "@/lib/pwa/keyboard-scroll-guard";
import { registerServiceWorker } from "@/lib/pwa/register-service-worker";
import { DialogProvider } from "@/lib/dialog/dialog-context";
import { ConfirmMealProvider } from "@/lib/confirm-meal/confirm-meal-context";
import { ToastProvider } from "@/lib/toast/toast-context";
import { ThemeProvider, useTheme } from "@/lib/theme/theme-context";
import "../global.css";

SplashScreen.preventAutoHideAsync().catch(() => {});

function ThemedStatusBar() {
  const { scheme } = useTheme();
  return <StatusBar style={scheme === "dark" ? "light" : "dark"} />;
}

function hideNativeSplash() {
  SplashScreen.setOptions({ fade: true, duration: 200 });
  SplashScreen.hideAsync().catch(() => {});
}

export default function RootLayout() {
  const [launchDone, setLaunchDone] = useState(false);
  const finishLaunch = useCallback(() => setLaunchDone(true), []);
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  // Safety net: the launch screen normally hides the native splash once it has painted.
  useEffect(() => {
    const id = setTimeout(hideNativeSplash, 4000);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  useEffect(() => installKeyboardScrollGuard(), []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) =>
      clearCacheOnSignOut(queryClient, event),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <ThemeProvider>
      {fontsLoaded ? <AppTree /> : null}
      {launchDone ? null : (
        <LaunchScreen ready={fontsLoaded} onShown={hideNativeSplash} onDone={finishLaunch} />
      )}
    </ThemeProvider>
  );
}

function AppTree() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            {/* Dentro do Toast: um erro disparado a partir de um diálogo
                precisa do toast já montado para ter onde aparecer. */}
            <DialogProvider>
              <ThemedStatusBar />
              {/* At the root so onboarding can open the drawer that the (app) layout hosts. */}
              <ConfirmMealProvider>
                <Stack screenOptions={{ headerShown: false, animation: "fade" }} />
              </ConfirmMealProvider>
            </DialogProvider>
          </ToastProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
