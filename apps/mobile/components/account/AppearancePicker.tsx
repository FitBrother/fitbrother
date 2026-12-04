import { Pressable, Text, View } from "react-native";
import { useTheme } from "@/lib/theme/theme-context";
import type { ThemePreference } from "@/lib/theme/theme-preference";

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "Automático" },
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
];

export function AppearancePicker() {
  const { preference, setPreference } = useTheme();

  return (
    <View accessibilityRole="radiogroup" className="flex-row gap-1 rounded-full bg-neutral-100 p-1">
      {OPTIONS.map(({ value, label }) => {
        const selected = preference === value;
        return (
          <Pressable
            key={value}
            onPress={() => setPreference(value)}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ checked: selected }}
            className={`min-h-[44px] flex-1 items-center justify-center rounded-full ${
              selected ? "bg-raised" : ""
            }`}
          >
            <Text
              className={`font-sans-semibold text-sm ${
                selected ? "text-neutral-900" : "text-neutral-500"
              }`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
