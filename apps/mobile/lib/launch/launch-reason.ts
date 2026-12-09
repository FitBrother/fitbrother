import { Platform } from "react-native";

/** True when the web page was reloaded (F5, pull to refresh, new version banner), not opened fresh. */
export function isForcedReload(): boolean {
  if (Platform.OS !== "web" || typeof performance === "undefined" || !performance.getEntriesByType)
    return false;
  const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return navigation?.type === "reload";
}
