import { useCallback, useEffect, useState } from "react";
import { LaunchScreen } from "@/components/domain/LaunchScreen";
import { useLaunchSettled } from "@/lib/launch/launch-context";
import { useHasStoredSession } from "@/lib/launch/stored-session";

interface LaunchHostProps {
  fontsLoaded: boolean;
  onShown: () => void;
}

/** Shows the launch screen only for a returning user (saved session) until the app is ready. */
export function LaunchHost({ fontsLoaded, onShown }: LaunchHostProps) {
  const hasSession = useHasStoredSession();
  const settled = useLaunchSettled();
  const [done, setDone] = useState(false);
  const finish = useCallback(() => setDone(true), []);

  // Without a session there is no launch screen: release the native splash as soon as the app can render.
  useEffect(() => {
    if (hasSession === false && fontsLoaded) onShown();
  }, [hasSession, fontsLoaded, onShown]);

  if (done || hasSession !== true) return null;
  return <LaunchScreen ready={fontsLoaded && settled} onShown={onShown} onDone={finish} />;
}
