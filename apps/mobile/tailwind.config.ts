import type { Config } from "tailwindcss";
import { tailwindColors } from "./lib/theme/palette";

// nativewind/preset ships an empty .d.ts so its `import` form fails the
// "not a module" check. `require` is the loader Tailwind uses anyway when
// resolving the preset, so we keep it — but mute the lint rule, narrowly.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nativewindPreset = require("nativewind/preset");

const config: Config = {
  // NativeWind controls the React Native color scheme at runtime. Its web
  // observer cannot do that while Tailwind uses the default `media` strategy.
  darkMode: "class",
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [nativewindPreset],
  theme: {
    extend: {
      // ─── Colors ──────────────────────────────────────────────────────────────
      // Every token reads a CSS variable so light/dark swap at runtime; the
      // values and their roles live in lib/theme/palette.ts (DESIGN_SYSTEM §2).
      colors: tailwindColors(),

      // ─── Typography ──────────────────────────────────────────────────────────
      fontFamily: {
        // Duas famílias da marca (DESIGN_SYSTEM §3):
        //   • Inter         → corpo: parágrafos, labels, inputs, metadados.
        //   • Space Grotesk → display: headings, títulos de card, números hero.
        //
        // ⚠️ ATENÇÃO React Native: usar SEMPRE estas famílias por peso.
        // Os utilitários nativos `font-medium`/`font-semibold`/`font-bold`
        // aplicam apenas `fontWeight` e NÃO trocam a fontFamily — o resultado é
        // a Regular sintetizada artificialmente. Use:
        //   Corpo (Inter):    font-sans / -medium / -semibold / -bold / -extrabold
        //   Display (Space Grotesk): font-display / -medium / -semibold / -bold
        // Space Grotesk vai só até 700 — display "extrabold" usa font-display-bold.
        sans: ["Inter_400Regular", "System"],
        "sans-medium": ["Inter_500Medium", "System"],
        "sans-semibold": ["Inter_600SemiBold", "System"],
        "sans-bold": ["Inter_700Bold", "System"],
        "sans-extrabold": ["Inter_800ExtraBold", "System"],
        display: ["SpaceGrotesk_500Medium", "System"],
        "display-medium": ["SpaceGrotesk_500Medium", "System"],
        "display-semibold": ["SpaceGrotesk_600SemiBold", "System"],
        "display-bold": ["SpaceGrotesk_700Bold", "System"],
      },

      fontSize: {
        xs: ["12px", { lineHeight: "16px" }],
        sm: ["14px", { lineHeight: "20px" }],
        base: ["16px", { lineHeight: "24px" }],
        lg: ["18px", { lineHeight: "28px" }],
        xl: ["20px", { lineHeight: "28px" }],
        "2xl": ["24px", { lineHeight: "32px" }],
        "3xl": ["28px", { lineHeight: "36px" }],
        "4xl": ["32px", { lineHeight: "40px" }],
        "5xl": ["40px", { lineHeight: "48px" }],
      },

      // ─── Spacing (base 4px — alinhado ao grid do Tailwind padrão) ────────────
      // O Tailwind já usa base 4px por padrão. As extensões abaixo adicionam
      // tokens semânticos específicos do app.
      spacing: {
        "safe-horizontal": "20px", // padding horizontal das telas
        "input-height": "52px", // altura dos inputs
        "button-height": "52px", // altura dos botões md
        "button-height-sm": "44px", // = alvo de toque mínimo
        "button-height-lg": "60px",
      },

      // ─── Border Radius ───────────────────────────────────────────────────────
      borderRadius: {
        // Já existem no Tailwind: rounded-xl (12px), rounded-full
        // Tokens semânticos para manter consistência:
        input: "12px", // → use rounded-xl
        card: "26px", // → use rounded-[26px]: a curva dos pills de 52pt (full ÷ 2)
        button: "9999px", // → use rounded-full
        badge: "9999px", // → use rounded-full
        banner: "12px", // → use rounded-xl
      },

      // ─── Box Shadows (iOS) ───────────────────────────────────────────────────
      // NativeWind v4 aplica shadow-* como shadowColor/shadowOffset/etc. no iOS.
      // Para Android, use elevation via style prop diretamente.
      boxShadow: {
        card: "0 1px 4px rgba(0, 0, 0, 0.06)",
        "card-md": "0 4px 12px rgba(0, 0, 0, 0.10)",
        none: "none",
      },
    },
  },
  plugins: [],
};

export default config;
