import { useEffect } from "react";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from "react-native-svg";
import type { BroPose } from "@/lib/meals/processing-stage";
import { lightPalette as brand } from "@/lib/theme/palette";

const AnimatedG = Animated.createAnimatedComponent(G);

// Brô's own colors stay fixed: he is the same character on light and dark screens.
const BODY = brand.primary[400];
const SHADE = brand.primary[600];
const BAND = brand.white;
const STRIPE = brand.protein[500];
const CROWN = brand.warning[400];

const HEAD = { cx: 60, top: 20, w: 84, hx: 106, hy: 86 };

function Headphones() {
  const s = HEAD.w / 100;
  return (
    <G testID="bro-accessory-listening">
      <G transform={`translate(${HEAD.cx} ${HEAD.top}) scale(${s})`}>
        <Path
          d="M-46 36Q-50-10 0-10Q50-10 46 36"
          stroke={brand.white}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
        />
        <Rect x={-58} y={26} width={18} height={28} rx={8} fill={brand.white} />
        <Rect x={40} y={26} width={18} height={28} rx={8} fill={brand.white} />
        <Rect x={-55} y={31} width={12} height={18} rx={5} fill={STRIPE} />
        <Rect x={43} y={31} width={12} height={18} rx={5} fill={STRIPE} />
      </G>
      <SvgText x={HEAD.cx + 44} y={HEAD.top + 4} fill={BODY} fontSize={14}>
        ♪
      </SvgText>
      <SvgText x={HEAD.cx - 56} y={HEAD.top + 8} fill={BODY} fontSize={12}>
        ♫
      </SvgText>
    </G>
  );
}

function Magnifier() {
  return (
    <G testID="bro-accessory-inspecting" transform={`translate(${HEAD.hx} ${HEAD.hy})`}>
      <Circle r={13} fill={BODY} fillOpacity={0.25} stroke={brand.white} strokeWidth={4} />
      <Path d="M9 9L19 19" stroke={brand.carbs[500]} strokeWidth={6} strokeLinecap="round" />
    </G>
  );
}

function Abacus() {
  const rows: [number, string][] = [
    [-7, brand.protein[500]],
    [0, brand.carbs[500]],
    [7, brand.fat[500]],
  ];
  return (
    <G testID="bro-accessory-counting" transform={`translate(${HEAD.hx} ${HEAD.hy})`}>
      <Rect
        x={-17}
        y={-15}
        width={34}
        height={30}
        rx={5}
        fill="#111111"
        stroke={brand.white}
        strokeWidth={2.5}
      />
      {rows.map(([y, fill], i) => (
        <G key={y}>
          <Path d={`M-12 ${y}H12`} stroke="#555555" strokeWidth={1.5} />
          <Circle cx={-8 + i * 5} cy={y} r={3.2} fill={fill} />
        </G>
      ))}
    </G>
  );
}

function Crown() {
  return (
    <G testID="bro-accessory-crowned" transform={`translate(${HEAD.cx} ${HEAD.top - 1})`}>
      <Path
        d="M-17 0L-19-17L-9-8L0-21L9-8L19-17L17 0Z"
        fill={CROWN}
        stroke={brand.black}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Circle cy={-21} r={2.6} fill={BODY} />
    </G>
  );
}

const CONFETTI: [number, number, string, number][] = [
  [-2, 10, brand.primary[400], 20],
  [118, 14, brand.protein[500], -30],
  [6, 40, brand.warning[400], 45],
  [114, 46, brand.fat[500], 10],
  [24, 0, brand.fat[500], -15],
  [98, -2, brand.primary[400], 35],
];

function Confetti() {
  return (
    <G testID="bro-accessory-celebrating">
      {CONFETTI.map(([x, y, fill, r]) => (
        <Rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={8}
          height={4}
          rx={1.5}
          fill={fill}
          transform={`rotate(${r} ${x + 4} ${y + 2})`}
        />
      ))}
    </G>
  );
}

const ACCESSORY: Record<BroPose, (() => React.JSX.Element) | null> = {
  idle: null,
  listening: Headphones,
  inspecting: Magnifier,
  counting: Abacus,
  crowned: Crown,
  celebrating: Confetti,
};

interface BroProps {
  pose?: BroPose;
  size?: number;
}

/** Brô, the Fitbrother mascot: the brother who writes down what you ate. */
export function Bro({ pose = "idle", size = 96 }: BroProps) {
  const reduced = useReducedMotion();
  const bob = useSharedValue(0);
  const lid = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    bob.value = withRepeat(withTiming(-3, { duration: 1200 }), -1, true);
    lid.value = withRepeat(
      withDelay(
        3600,
        withSequence(withTiming(1, { duration: 90 }), withTiming(0, { duration: 120 })),
      ),
      -1,
    );
  }, [bob, lid, reduced]);

  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const lidProps = useAnimatedProps(() => ({ opacity: lid.value }));
  const Accessory = ACCESSORY[pose];

  return (
    <Animated.View style={[{ width: size, height: size * (132 / 148) }, bobStyle]}>
      <Svg width="100%" height="100%" viewBox="-14 -16 148 132">
        <Ellipse cx={17} cy={84} rx={6} ry={9} fill={BODY} />
        <Ellipse cx={103} cy={84} rx={6} ry={9} fill={SHADE} />
        <Path
          d="M60 20C86 20 100 46 100 72C100 97 82 108 60 108C38 108 20 97 20 72C20 46 34 20 60 20Z"
          fill={BODY}
        />
        <Path
          d="M98 60C100 66 100 70 100 72C100 97 82 108 60 108C48 108 37 105 30 98C72 100 94 86 98 60Z"
          fill={SHADE}
        />
        <Ellipse
          cx={42}
          cy={34}
          rx={9}
          ry={4.5}
          fill={brand.white}
          opacity={0.35}
          transform="rotate(-28 42 34)"
        />
        <Path d="M23 50Q60 36 97 50L99 60Q60 46 21 60Z" fill={BAND} />
        <Path d="M22 55Q60 41 98 55" stroke={STRIPE} strokeWidth={2.5} fill="none" />
        <Path d="M97 51l11-6-1 10zM98 56l9 8-11 0z" fill={BAND} />
        <Ellipse cx={47} cy={73} rx={7} ry={8} fill={brand.white} />
        <Ellipse cx={73} cy={73} rx={7} ry={8} fill={brand.white} />
        <Circle cx={48} cy={74} r={3.8} fill={brand.black} />
        <Circle cx={74} cy={74} r={3.8} fill={brand.black} />
        <Circle cx={49.5} cy={72.5} r={1.2} fill={brand.white} />
        <Circle cx={75.5} cy={72.5} r={1.2} fill={brand.white} />
        <AnimatedG animatedProps={lidProps}>
          <Ellipse cx={47} cy={73} rx={7.5} ry={8.5} fill={BODY} />
          <Ellipse cx={73} cy={73} rx={7.5} ry={8.5} fill={BODY} />
          <Path
            d="M41 74q6 4 12 0M67 74q6 4 12 0"
            stroke={brand.ink}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
          />
        </AnimatedG>
        <Path
          d="M53 88Q60 95 67 88"
          stroke={brand.ink}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
        <Circle cx={37} cy={86} r={5} fill={STRIPE} opacity={0.45} />
        <Circle cx={83} cy={86} r={5} fill={STRIPE} opacity={0.45} />
        {Accessory ? <Accessory /> : null}
      </Svg>
    </Animated.View>
  );
}
