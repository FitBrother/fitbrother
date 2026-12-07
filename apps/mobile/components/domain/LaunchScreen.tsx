import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { initialWindowMetrics } from "react-native-safe-area-context";
import { Bro } from "@/components/domain/bro/Bro";
import { Logo } from "@/components/Logo";
import { isForcedReload } from "@/lib/launch/launch-reason";
import { LAUNCH_STEP_MS, launchStage } from "@/lib/launch/launch-stage";

/** Same width as the native splash image, so Brô doesn't jump when this takes over. */
export const LAUNCH_BRO_SIZE = 128;
const FADE_OUT_MS = 200;
// Brô's body sits 14 viewBox units below the center of his box (which leaves room for accessories).
const BRO_BODY_OFFSET = 14 * (LAUNCH_BRO_SIZE / 148);
const TEXT_TOP_OFFSET = 70;
const LOGO_HEIGHT = 24;
const LOGO_BOTTOM_GAP = 32;
const LOGO_WAIT_MS = 600;

interface LaunchScreenProps {
  ready: boolean;
  onShown: () => void;
  onDone: () => void;
}

/** Covers the app until it is ready: Brô stays centered like the native splash and takes notes. */
export function LaunchScreen({ ready, onShown, onDone }: LaunchScreenProps) {
  const [elapsed, setElapsed] = useState(0);
  const [reload] = useState(isForcedReload);
  const stage = launchStage(elapsed, reload);
  const reduced = useReducedMotion();
  const shown = useRef(false);
  const [laidOut, setLaidOut] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [logoWaitOver, setLogoWaitOver] = useState(false);
  const glow = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const startedAt = Date.now();
    const checkpoints = [1, 2].map((i) => i * LAUNCH_STEP_MS);
    const ids = checkpoints.map((at) => setTimeout(() => setElapsed(Date.now() - startedAt), at));
    return () => ids.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setLogoWaitOver(true), LOGO_WAIT_MS);
    return () => clearTimeout(id);
  }, []);

  // Reveal only once the logo is drawn, so nothing pops in after the native or HTML splash goes away.
  useEffect(() => {
    if (!laidOut || !(logoLoaded || logoWaitOver) || shown.current) return;
    const id = requestAnimationFrame(() => {
      shown.current = true;
      onShown();
    });
    return () => cancelAnimationFrame(id);
  }, [laidOut, logoLoaded, logoWaitOver, onShown]);

  useEffect(() => {
    if (reduced) return;
    glow.value = withRepeat(withTiming(0.55, { duration: 800 }), -1, true);
  }, [glow, reduced]);

  useEffect(() => {
    if (!ready) return;
    opacity.value = withTiming(0, { duration: FADE_OUT_MS });
    const id = setTimeout(onDone, FADE_OUT_MS);
    return () => clearTimeout(id);
  }, [ready, onDone, opacity]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.top, containerStyle]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Abrindo o Fitbrother"
      onLayout={() => setLaidOut(true)}
    >
      <View className="flex-1 items-center justify-center bg-neutral-50">
        <View style={{ transform: [{ translateY: -BRO_BODY_OFFSET }] }}>
          <Bro pose={stage.pose} size={LAUNCH_BRO_SIZE} />
        </View>
        <View
          className="absolute items-center gap-3"
          style={{ top: "50%", marginTop: TEXT_TOP_OFFSET }}
        >
          <Animated.View style={glowStyle}>
            {/* System font on purpose: the app fonts are still loading while this shows. */}
            <Text className="text-base text-neutral-800" style={{ fontWeight: "600" }}>
              {stage.label}
            </Text>
          </Animated.View>
          <View className="flex-row gap-1.5">
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                className={`h-1 w-6 rounded-full ${i <= stage.step ? "bg-primary-400" : "bg-neutral-200"}`}
              />
            ))}
          </View>
        </View>
        <View
          className="absolute items-center"
          style={{ bottom: LOGO_BOTTOM_GAP + (initialWindowMetrics?.insets.bottom ?? 0) }}
        >
          <Logo height={LOGO_HEIGHT} onLoad={() => setLogoLoaded(true)} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  top: { zIndex: 9999, elevation: 9999 },
});
