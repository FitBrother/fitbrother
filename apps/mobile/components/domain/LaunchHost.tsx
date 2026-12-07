import { useCallback, useState } from "react";
import { LaunchScreen } from "@/components/domain/LaunchScreen";
import { useLaunchSettled } from "@/lib/launch/launch-context";

interface LaunchHostProps {
  fontsLoaded: boolean;
  onShown: () => void;
}

/** Shows the launch screen until fonts are ready and every startup gate has settled. */
export function LaunchHost({ fontsLoaded, onShown }: LaunchHostProps) {
  const settled = useLaunchSettled();
  const [done, setDone] = useState(false);
  const finish = useCallback(() => setDone(true), []);

  if (done) return null;
  return <LaunchScreen ready={fontsLoaded && settled} onShown={onShown} onDone={finish} />;
}
