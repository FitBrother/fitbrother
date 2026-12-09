import { useEffect, useId } from "react";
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
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import type { BroPose } from "@/lib/meals/processing-stage";
import { lightPalette as brand } from "@/lib/theme/palette";

const AnimatedG = Animated.createAnimatedComponent(G);

// Brô's own colors stay fixed: he is the same character on light and dark screens.
const G_ = brand.primary;
const C = {
  ink: brand.ink,
  white: brand.white,
  pink: brand.protein[500],
  pinkSoft: "#F28BA0",
  gold: brand.warning[400],
  goldDeep: brand.warning[600],
  purple: brand.fat[500],
  bandShade: "#D5E2DD",
  crease: "#B9CBC4",
  paperShade: "#E4EEEA",
  wood: "#F5D9A8",
  iris: "#18362C",
  eyeShade: "#CFE3DC",
};

const VIEW_W = 200;
const VIEW_H = 196;

const BODY =
  "M100 34C140 34 162 70 162 112C162 150 136 170 100 170C64 170 38 150 38 112C38 70 60 34 100 34Z";
const BAND = "M30 86Q100 56 170 86L170 101Q100 72 30 101Z";
const BAND_EDGE = "M30 101Q100 72 170 101";
const STRIPE = "M30 93.5Q100 64 170 93.5";
const TAILS = "M155 85Q172 68 188 74Q178 86 158 93ZM156 94Q180 92 188 106Q172 106 156 100Z";
const EYE_X = [80, 120];
const EYE_Y = 112;

type ArmSet = "down" | "up" | "hold" | "magnify";
type Face = "smile" | "look" | "focus" | "cheer";

const ARMS: Record<ArmSet, [string, string]> = {
  down: ["M48 120Q33 130 31 147", "M152 120Q167 130 169 147"],
  up: ["M47 106Q28 88 26 62", "M153 106Q172 88 174 62"],
  hold: ["M47 122Q44 146 64 152", "M153 120Q142 146 114 146"],
  magnify: ["M48 116Q30 112 28 97", "M152 120Q167 130 169 147"],
};

const FIGURE: Record<BroPose, { arms: ArmSet; face: Face }> = {
  idle: { arms: "down", face: "smile" },
  listening: { arms: "down", face: "smile" },
  inspecting: { arms: "magnify", face: "look" },
  counting: { arms: "hold", face: "focus" },
  crowned: { arms: "down", face: "smile" },
  celebrating: { arms: "up", face: "cheer" },
};

const GAZE: Record<"smile" | "look" | "focus", [number, number]> = {
  smile: [1, 1],
  look: [-3, -2],
  focus: [-2, 4],
};

const BROWS: Record<Face, [string, string]> = {
  smile: ["M70 97Q80 92 90 96", "M110 96Q120 92 130 97"],
  look: ["M70 95Q80 89 90 95", "M110 96Q120 92 130 97"],
  focus: ["M70 99L91 95", "M109 95L130 99"],
  cheer: ["M69 93Q80 85 91 92", "M109 92Q120 85 131 93"],
};

const CONFETTI: [number, number, number, number, number, string][] = [
  [24, 38, 8, 4, -30, C.pink],
  [176, 30, 8, 4, 25, C.gold],
  [44, 18, 6, 6, 15, C.purple],
  [158, 14, 5, 5, -10, G_[300]],
  [188, 52, 7, 3, 60, C.purple],
  [12, 64, 6, 3, 40, C.gold],
  [100, 12, 7, 3, -20, C.pink],
  [132, 22, 4, 4, 0, C.gold],
  [70, 24, 5, 3, 30, G_[300]],
];

export type BroLook = "vinyl" | "sticker";

type Ids = Record<
  "body" | "limb" | "band" | "spec" | "cheek" | "floor" | "eye" | "iris" | "rim" | "clip",
  string
>;

const url = (id: string) => `url(#${id})`;

function useGradientIds(): Ids {
  const base = `bro${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const keys = [
    "body",
    "limb",
    "band",
    "spec",
    "cheek",
    "floor",
    "eye",
    "iris",
    "rim",
    "clip",
  ] as const;
  return Object.fromEntries(keys.map((k) => [k, `${base}${k}`])) as Ids;
}

function VinylDefs({ ids }: { ids: Ids }) {
  return (
    <Defs>
      <RadialGradient id={ids.body} gradientUnits="userSpaceOnUse" cx={76} cy={66} r={128}>
        <Stop offset={0} stopColor={G_[200]} />
        <Stop offset={0.34} stopColor={G_[400]} />
        <Stop offset={0.74} stopColor={G_[600]} />
        <Stop offset={1} stopColor={G_[800]} />
      </RadialGradient>
      <RadialGradient id={ids.limb} cx={0.35} cy={0.3} r={0.9}>
        <Stop offset={0} stopColor={G_[300]} />
        <Stop offset={1} stopColor={G_[700]} />
      </RadialGradient>
      <LinearGradient id={ids.band} x1={0} y1={0} x2={0} y2={1}>
        <Stop offset={0} stopColor={C.white} />
        <Stop offset={1} stopColor={C.bandShade} />
      </LinearGradient>
      <RadialGradient id={ids.spec} cx={0.5} cy={0.5} r={0.5}>
        <Stop offset={0} stopColor={C.white} stopOpacity={0.85} />
        <Stop offset={1} stopColor={C.white} stopOpacity={0} />
      </RadialGradient>
      <RadialGradient id={ids.cheek} cx={0.5} cy={0.5} r={0.5}>
        <Stop offset={0} stopColor={C.pinkSoft} stopOpacity={0.85} />
        <Stop offset={1} stopColor={C.pinkSoft} stopOpacity={0} />
      </RadialGradient>
      <RadialGradient id={ids.floor} cx={0.5} cy={0.5} r={0.5}>
        <Stop offset={0} stopColor={brand.black} stopOpacity={0.32} />
        <Stop offset={1} stopColor={brand.black} stopOpacity={0} />
      </RadialGradient>
      <RadialGradient id={ids.eye} cx={0.45} cy={0.3} r={0.8}>
        <Stop offset={0.6} stopColor={C.white} />
        <Stop offset={1} stopColor={C.eyeShade} />
      </RadialGradient>
      <RadialGradient id={ids.iris} cx={0.4} cy={0.35} r={0.7}>
        <Stop offset={0} stopColor={C.iris} />
        <Stop offset={1} stopColor={C.ink} />
      </RadialGradient>
      <LinearGradient id={ids.rim} x1={0} y1={0} x2={1} y2={0}>
        <Stop offset={0} stopColor={G_[100]} stopOpacity={0} />
        <Stop offset={1} stopColor={G_[100]} stopOpacity={0.75} />
      </LinearGradient>
      <ClipPath id={ids.clip}>
        <Path d={BODY} />
      </ClipPath>
    </Defs>
  );
}

function Limb({ d, sticker, ids }: { d: string; sticker: boolean; ids: Ids }) {
  if (sticker) {
    return (
      <G>
        <Path d={d} fill="none" stroke={C.ink} strokeWidth={18} strokeLinecap="round" />
        <Path d={d} fill="none" stroke={G_[400]} strokeWidth={8.5} strokeLinecap="round" />
      </G>
    );
  }
  return (
    <G>
      <Path d={d} fill="none" stroke={url(ids.limb)} strokeWidth={17} strokeLinecap="round" />
      <Path
        d={d}
        fill="none"
        stroke={G_[300]}
        strokeOpacity={0.55}
        strokeWidth={5}
        strokeLinecap="round"
        transform="translate(-2 -2.5)"
      />
    </G>
  );
}

function StickerBorder({ arms }: { arms: ArmSet }) {
  const layer = (color: string, dy: number, opacity: number) => (
    <G opacity={opacity} transform={`translate(0 ${dy})`}>
      <Path d={BODY} fill={color} stroke={color} strokeWidth={22} strokeLinejoin="round" />
      <Path d={TAILS} fill={color} stroke={color} strokeWidth={22} strokeLinejoin="round" />
      {EYE_X.map((x) => (
        <Ellipse
          key={x}
          cx={x}
          cy={171}
          rx={18}
          ry={10}
          fill={color}
          stroke={color}
          strokeWidth={22}
        />
      ))}
      {ARMS[arms].map((d) => (
        <Path key={d} d={d} fill="none" stroke={color} strokeWidth={40} strokeLinecap="round" />
      ))}
      {arms === "hold" ? (
        <Rect
          x={0}
          y={0}
          width={36}
          height={44}
          rx={5}
          fill={color}
          stroke={color}
          strokeWidth={22}
          transform="translate(54 120) rotate(-9)"
        />
      ) : null}
    </G>
  );
  return (
    <G>
      {layer(brand.black, 5, 0.18)}
      {layer(C.white, 0, 1)}
    </G>
  );
}

function Confetti({ outline }: { outline?: string }) {
  return (
    <G testID="bro-accessory-celebrating">
      {CONFETTI.map(([x, y, w, h, r, fill]) => (
        <Rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={w}
          height={h}
          rx={1.2}
          fill={fill}
          stroke={outline}
          strokeWidth={outline ? 1.6 : 0}
          transform={`rotate(${r} ${x} ${y})`}
        />
      ))}
    </G>
  );
}

function Magnifier({ outline }: { outline?: string }) {
  return (
    <G testID="bro-accessory-inspecting">
      <Path d="M30 84L28 97" stroke={outline ?? C.goldDeep} strokeWidth={8} strokeLinecap="round" />
      {outline ? (
        <Circle cx={30} cy={68} r={15} fill="none" stroke={outline} strokeWidth={10} />
      ) : null}
      <Circle
        cx={30}
        cy={68}
        r={15}
        fill={G_[100]}
        fillOpacity={0.4}
        stroke={C.white}
        strokeWidth={5}
      />
      <Path
        d="M22 63Q25 57 32 56"
        stroke={C.white}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </G>
  );
}

function Headphones({ outline }: { outline?: string }) {
  const arc = "M40 104Q34 16 100 18Q166 16 160 104";
  return (
    <G testID="bro-accessory-listening">
      {outline ? (
        <Path d={arc} fill="none" stroke={outline} strokeWidth={13} strokeLinecap="round" />
      ) : null}
      <Path d={arc} fill="none" stroke={C.white} strokeWidth={7} strokeLinecap="round" />
      {[26, 154].map((x) => (
        <G key={x}>
          <Rect
            x={x}
            y={90}
            width={20}
            height={34}
            rx={9}
            fill={C.white}
            stroke={outline ?? C.bandShade}
            strokeWidth={outline ? 4 : 2}
          />
          <Rect x={x + 4} y={96} width={12} height={22} rx={5} fill={C.pink} />
        </G>
      ))}
      <SvgText x={170} y={38} fill={G_[300]} fontSize={24}>
        ♪
      </SvgText>
      <SvgText x={10} y={52} fill={C.pink} fontSize={20}>
        ♫
      </SvgText>
    </G>
  );
}

function Crown({ outline }: { outline?: string }) {
  return (
    <G testID="bro-accessory-crowned" transform="translate(100 40)">
      <Path
        d="M-28 0L-31-28L-14-13L0-35L14-13L31-28L28 0Z"
        fill={C.gold}
        stroke={outline ?? C.goldDeep}
        strokeWidth={outline ? 4 : 2}
        strokeLinejoin="round"
      />
      <Path d="M-27.5-8H27.5L28 0H-28Z" fill={C.goldDeep} opacity={0.45} />
      <Circle cy={-35} r={4.5} fill={C.pink} stroke={outline} strokeWidth={outline ? 2.5 : 0} />
      <Circle cx={-31} cy={-28} r={3} fill={C.white} />
      <Circle cx={31} cy={-28} r={3} fill={C.white} />
      <Circle cy={-14} r={4} fill={G_[400]} />
    </G>
  );
}

function Notepad({ outline }: { outline?: string }) {
  const lw = outline ? 3.5 : 0;
  const rules: [string, string][] = [
    ["M7 17H29", brand.protein[500]],
    ["M7 24H26", brand.carbs[500]],
    ["M7 31H22", brand.fat[500]],
  ];
  return (
    <G testID="bro-accessory-counting">
      <G transform="translate(54 120) rotate(-9)">
        <Rect
          x={0}
          y={0}
          width={36}
          height={44}
          rx={5}
          fill={C.white}
          stroke={outline}
          strokeWidth={lw}
        />
        {outline ? null : <Rect x={0} y={32} width={36} height={12} rx={5} fill={C.paperShade} />}
        <Rect
          x={0}
          y={0}
          width={36}
          height={8}
          rx={4}
          fill={C.pink}
          stroke={outline}
          strokeWidth={lw}
        />
        {rules.map(([d, stroke]) => (
          <Path key={d} d={d} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        ))}
      </G>
      <G transform="translate(110 146) rotate(-58)">
        <Rect
          x={0}
          y={-3.5}
          width={30}
          height={7}
          rx={1.5}
          fill={C.gold}
          stroke={outline}
          strokeWidth={lw * 0.7}
        />
        <Path
          d="M30-3.5L38 0L30 3.5Z"
          fill={C.wood}
          stroke={outline}
          strokeWidth={lw * 0.7}
          strokeLinejoin="round"
        />
        <Rect
          x={-5}
          y={-3.5}
          width={6}
          height={7}
          rx={1.5}
          fill={C.pinkSoft}
          stroke={outline}
          strokeWidth={lw * 0.7}
        />
      </G>
    </G>
  );
}

const BACK_ACCESSORY: Partial<Record<BroPose, (p: { outline?: string }) => React.JSX.Element>> = {
  inspecting: Magnifier,
  celebrating: Confetti,
};

const FRONT_ACCESSORY: Partial<Record<BroPose, (p: { outline?: string }) => React.JSX.Element>> = {
  listening: Headphones,
  counting: Notepad,
  crowned: Crown,
};

function Mouth({ face }: { face: Face }) {
  if (face === "cheer") {
    return (
      <G>
        <Path
          d="M84 131Q100 134 116 131Q115 153 100 154Q85 153 84 131Z"
          fill={C.ink}
          stroke={C.ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Path d="M91 146Q100 139 109 146Q105 153 100 153Q95 153 91 146Z" fill={C.pink} />
      </G>
    );
  }
  if (face === "focus") {
    return (
      <G>
        <Path d="M104 140Q109 149 114 141Z" fill={C.pink} stroke={C.ink} strokeWidth={1.5} />
        <Path
          d="M91 138Q101 142 112 137"
          fill="none"
          stroke={C.ink}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </G>
    );
  }
  return (
    <Path
      d="M88 134Q100 146 112 134"
      fill="none"
      stroke={C.ink}
      strokeWidth={4.5}
      strokeLinecap="round"
    />
  );
}

function Eyes({ face, sticker, ids }: { face: Face; sticker: boolean; ids: Ids }) {
  if (face === "cheer") {
    return (
      <G>
        {EYE_X.map((x) => (
          <Path
            key={x}
            d={`M${x - 11} ${EYE_Y + 3}Q${x} ${EYE_Y - 11} ${x + 11} ${EYE_Y + 3}`}
            fill="none"
            stroke={C.ink}
            strokeWidth={sticker ? 6 : 5}
            strokeLinecap="round"
          />
        ))}
      </G>
    );
  }
  const [dx, dy] = GAZE[face];
  return (
    <G>
      {EYE_X.map((x) =>
        sticker ? (
          <G key={x}>
            <Ellipse
              cx={x}
              cy={EYE_Y + 2}
              rx={11}
              ry={12.5}
              fill={C.white}
              stroke={C.ink}
              strokeWidth={3.5}
            />
            <Ellipse cx={x + dx} cy={EYE_Y + dy + 1} rx={6.5} ry={8} fill={C.ink} />
            <Circle cx={x + dx + 2.5} cy={EYE_Y + dy - 2.5} r={2.6} fill={C.white} />
          </G>
        ) : (
          <G key={x}>
            <Ellipse cx={x} cy={EYE_Y} rx={11} ry={13} fill={url(ids.eye)} />
            <Ellipse cx={x + dx} cy={EYE_Y + dy} rx={7} ry={8.5} fill={url(ids.iris)} />
            <Circle cx={x + dx + 3} cy={EYE_Y + dy - 4} r={3} fill={C.white} />
            <Circle
              cx={x + dx - 3}
              cy={EYE_Y + dy + 3.5}
              r={1.3}
              fill={C.white}
              fillOpacity={0.8}
            />
            {face === "focus" ? (
              <Path
                d={`M${x - 12} 106Q${x} 102 ${x + 12} 106L${x + 12} 97L${x - 12} 97Z`}
                fill={url(ids.body)}
              />
            ) : null}
          </G>
        ),
      )}
    </G>
  );
}

interface BroProps {
  pose?: BroPose;
  size?: number;
  /** `vinyl` is the in-app Brô; `sticker` is the outlined version for achievements and shares. */
  look?: BroLook;
}

/** Brô, the Fitbrother mascot: the buddy who writes down what you ate. */
export function Bro({ pose = "idle", size = 96, look = "vinyl" }: BroProps) {
  const ids = useGradientIds();
  const reduced = useReducedMotion();
  const bob = useSharedValue(0);
  const lid = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    bob.value = withRepeat(withTiming(-4, { duration: 1200 }), -1, true);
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

  const sticker = look === "sticker";
  const outline = sticker ? C.ink : undefined;
  const { arms, face } = FIGURE[pose];
  const [leftArm, rightArm] = ARMS[arms];
  const Back = BACK_ACCESSORY[pose];
  const Front = FRONT_ACCESSORY[pose];
  const blinks = face === "smile" || face === "look";

  return (
    <Animated.View style={[{ width: size, height: size * (VIEW_H / VIEW_W) }, bobStyle]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
        {sticker ? (
          <Defs>
            <ClipPath id={ids.clip}>
              <Path d={BODY} />
            </ClipPath>
          </Defs>
        ) : (
          <VinylDefs ids={ids} />
        )}

        {sticker ? (
          <StickerBorder arms={arms} />
        ) : (
          <Ellipse cx={100} cy={182} rx={62} ry={9} fill={url(ids.floor)} />
        )}
        {Back ? <Back outline={outline} /> : null}

        {sticker ? (
          <G>
            <Ellipse
              cx={80}
              cy={171}
              rx={18}
              ry={10}
              fill={G_[600]}
              stroke={C.ink}
              strokeWidth={5}
            />
            <Ellipse
              cx={120}
              cy={171}
              rx={18}
              ry={10}
              fill={G_[600]}
              stroke={C.ink}
              strokeWidth={5}
            />
          </G>
        ) : (
          <G>
            <Ellipse cx={80} cy={171} rx={18} ry={10} fill={G_[700]} />
            <Ellipse cx={77} cy={167} rx={10} ry={4} fill={G_[500]} />
            <Ellipse cx={120} cy={171} rx={18} ry={10} fill={G_[800]} />
            <Ellipse cx={117} cy={167} rx={10} ry={4} fill={G_[600]} />
          </G>
        )}

        {arms === "hold" ? null : (
          <G>
            <Limb d={leftArm} sticker={sticker} ids={ids} />
            <Limb d={rightArm} sticker={sticker} ids={ids} />
          </G>
        )}

        {sticker ? (
          <Path d={TAILS} fill={C.white} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        ) : (
          <G>
            <Path d={TAILS} fill={url(ids.band)} />
            <Path d="M158 93Q172 88 184 78" stroke={C.crease} strokeWidth={1.5} fill="none" />
          </G>
        )}

        <Path d={BODY} fill={sticker ? G_[400] : url(ids.body)} />
        {sticker ? (
          <G clipPath={url(ids.clip)}>
            <Path d="M146 62C172 96 166 150 118 172L170 172L170 60Z" fill={G_[600]} />
            <Path d="M30 160Q100 178 170 150L170 180L30 180Z" fill={G_[600]} />
            <Path d={BAND} fill={C.white} stroke={C.ink} strokeWidth={4} />
            <Path d={STRIPE} fill="none" stroke={C.pink} strokeWidth={5} />
          </G>
        ) : (
          <G clipPath={url(ids.clip)}>
            <Path d={BODY} fill="none" stroke={G_[900]} strokeOpacity={0.28} strokeWidth={10} />
            <Path
              d="M150 70Q170 112 146 158"
              fill="none"
              stroke={url(ids.rim)}
              strokeWidth={7}
              strokeLinecap="round"
            />
            <Path d={BAND} fill={url(ids.band)} />
            <Path d={STRIPE} fill="none" stroke={C.pink} strokeWidth={4} />
            <Path d={BAND_EDGE} fill="none" stroke={G_[900]} strokeOpacity={0.25} strokeWidth={3} />
          </G>
        )}

        {sticker ? (
          <G>
            <Path d={BODY} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <Path
              d="M62 56Q70 46 82 42"
              fill="none"
              stroke={C.white}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <Circle cx={91} cy={40} r={3} fill={C.white} />
            {BROWS[face].map((d) => (
              <Path
                key={d}
                d={d}
                fill="none"
                stroke={C.ink}
                strokeWidth={5}
                strokeLinecap="round"
              />
            ))}
            <Ellipse cx={63} cy={133} rx={8} ry={5} fill={C.pinkSoft} />
            <Ellipse cx={137} cy={133} rx={8} ry={5} fill={C.pinkSoft} />
          </G>
        ) : (
          <G>
            <Ellipse
              cx={70}
              cy={56}
              rx={24}
              ry={11}
              fill={url(ids.spec)}
              transform="rotate(-30 70 56)"
            />
            <Circle cx={92} cy={44} r={3} fill={C.white} fillOpacity={0.8} />
            <Ellipse cx={64} cy={131} rx={13} ry={8} fill={url(ids.cheek)} />
            <Ellipse cx={136} cy={131} rx={13} ry={8} fill={url(ids.cheek)} />
          </G>
        )}

        <Eyes face={face} sticker={sticker} ids={ids} />
        {blinks ? (
          <AnimatedG animatedProps={lidProps} opacity={0}>
            {EYE_X.map((x) => (
              <G key={x}>
                <Ellipse
                  cx={x}
                  cy={EYE_Y + (sticker ? 2 : 0)}
                  rx={sticker ? 13.5 : 12}
                  ry={sticker ? 15 : 14}
                  fill={sticker ? G_[400] : url(ids.body)}
                />
                <Path
                  d={`M${x - 10} ${EYE_Y + 2}Q${x} ${EYE_Y + 9} ${x + 10} ${EYE_Y + 2}`}
                  fill="none"
                  stroke={C.ink}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              </G>
            ))}
          </AnimatedG>
        ) : null}
        <Mouth face={face} />

        {Front ? <Front outline={outline} /> : null}
        {arms === "hold" ? (
          <G>
            <Limb d={leftArm} sticker={sticker} ids={ids} />
            <Limb d={rightArm} sticker={sticker} ids={ids} />
          </G>
        ) : null}
      </Svg>
    </Animated.View>
  );
}
