import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/** Holds must stay at zero this long, so a redirect between two gates doesn't count as done. */
export const LAUNCH_SETTLE_MS = 100;
/** Never keep the user on the splash longer than this, even if a gate never resolves. */
export const LAUNCH_MAX_MS = 5000;

interface LaunchContextValue {
  acquire: () => () => void;
  settled: boolean;
}

const LaunchContext = createContext<LaunchContextValue>({
  acquire: () => () => {},
  settled: true,
});

interface LaunchProviderProps {
  armed: boolean;
  children: ReactNode;
}

/** Tracks the startup gates (session, profile, Home data) that keep the launch screen up. */
export function LaunchProvider({ armed, children }: LaunchProviderProps) {
  const holds = useRef(0);
  const [tick, setTick] = useState(0);
  const [settled, setSettled] = useState(false);

  const acquire = useCallback(() => {
    holds.current += 1;
    setTick((t) => t + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      holds.current -= 1;
      setTick((t) => t + 1);
    };
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setSettled(true), LAUNCH_MAX_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!armed || settled) return;
    const id = setTimeout(() => {
      if (holds.current === 0) setSettled(true);
    }, LAUNCH_SETTLE_MS);
    return () => clearTimeout(id);
  }, [armed, settled, tick]);

  const value = useMemo(() => ({ acquire, settled }), [acquire, settled]);
  return <LaunchContext.Provider value={value}>{children}</LaunchContext.Provider>;
}

/** Keeps the launch screen up while `active`; a no-op outside a LaunchProvider. */
export function useLaunchHold(active: boolean) {
  const { acquire } = useContext(LaunchContext);
  useEffect(() => {
    if (!active) return;
    return acquire();
  }, [active, acquire]);
}

export function useLaunchSettled(): boolean {
  return useContext(LaunchContext).settled;
}
