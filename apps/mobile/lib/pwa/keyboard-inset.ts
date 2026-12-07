import { Platform } from "react-native";

// Below this the change is the browser's own toolbar, not a keyboard (same bar as keyboard-scroll-guard).
const MIN_KEYBOARD_PX = 80;

/**
 * How far the on-screen keyboard covers the bottom of the layout viewport,
 * minus whatever the browser already panned the page to reveal the input.
 */
export function keyboardInset(params: {
  layoutHeight: number;
  visualHeight: number;
  visualOffsetTop: number;
}): number {
  const covered = params.layoutHeight - params.visualHeight;
  if (covered < MIN_KEYBOARD_PX) return 0;
  return Math.max(0, covered - params.visualOffsetTop);
}

/** Web only: React Native's Keyboard events never fire in the browser. */
export function subscribeKeyboardInset(onChange: (inset: number) => void): () => void {
  const viewport = typeof window === "undefined" ? undefined : window.visualViewport;
  if (Platform.OS !== "web" || !viewport) return () => {};

  const measure = () =>
    onChange(
      keyboardInset({
        layoutHeight: window.innerHeight,
        visualHeight: viewport.height,
        visualOffsetTop: viewport.offsetTop,
      }),
    );

  viewport.addEventListener("resize", measure);
  viewport.addEventListener("scroll", measure);
  return () => {
    viewport.removeEventListener("resize", measure);
    viewport.removeEventListener("scroll", measure);
  };
}
