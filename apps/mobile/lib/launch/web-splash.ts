import { Platform } from "react-native";

/** The HTML splash lives outside #root so React mounting never wipes it; the overlay removes it once painted. */
export function removeWebLaunchSplash(): void {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  document.getElementById("fb-launch")?.remove();
}
