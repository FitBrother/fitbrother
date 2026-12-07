import { ChevronDown, ChevronUp, Clock } from "lucide-react-native";
import { useContext, useEffect, useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { WheelPicker } from "@/components/WheelPicker";
import { colors } from "@/lib/colors";

type Props = {
  visible: boolean;
  initialHour: number;
  initialMinute: number;
  onCancel: () => void;
  onConfirm: (hour: number, minute: number) => void;
};

const MINUTE_STEP = 5;

// The minute wheel has no 60, so rounding caps at 55 instead of carrying into the hour.
function roundMinute(minute: number): number {
  return Math.min(60 - MINUTE_STEP, Math.round(minute / MINUTE_STEP) * MINUTE_STEP);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function TimePicker({ visible, initialHour, initialMinute, onCancel, onConfirm }: Props) {
  // Read leniently: the picker also renders in tests and screens without a SafeAreaProvider.
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(roundMinute(initialMinute));

  useEffect(() => {
    if (!visible) return;
    setHour(initialHour);
    setMinute(roundMinute(initialMinute));
  }, [visible, initialHour, initialMinute]);

  const setNow = () => {
    const now = new Date();
    setHour(now.getHours());
    setMinute(roundMinute(now.getMinutes()));
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View className="flex-1 justify-end">
        <Pressable
          onPress={onCancel}
          className="absolute inset-0 bg-black/50"
          accessibilityRole="button"
          accessibilityLabel="Fechar seletor de hora"
        />
        <View
          className="w-full self-center rounded-t-3xl bg-surface px-5 pt-3"
          style={{ maxWidth: 480, paddingBottom: bottomInset + 16 }}
        >
          <View className="mb-4 h-1 w-10 self-center rounded-full bg-neutral-200" />
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-lg font-display-semibold text-neutral-900">
              Horário da refeição
            </Text>
            <Pressable
              onPress={setNow}
              accessibilityRole="button"
              accessibilityLabel="Usar horário atual"
              className="min-h-[44px] flex-row items-center gap-1.5 rounded-full px-3 active:bg-neutral-100"
            >
              <Clock size={16} color={colors.primary[500]} />
              <Text className="text-sm font-sans-semibold text-primary-500">Agora</Text>
            </Pressable>
          </View>

          <View className="flex-row items-center justify-center gap-2 py-2">
            <TimeColumn label="Hora" value={hour} max={23} step={1} onChange={setHour} />
            <Text
              className="pb-1 text-5xl font-display-bold text-neutral-400"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              :
            </Text>
            <TimeColumn
              label="Minuto"
              value={minute}
              max={60 - MINUTE_STEP}
              step={MINUTE_STEP}
              onChange={setMinute}
            />
          </View>

          <View className="mt-4 flex-row gap-3">
            <Pressable
              onPress={onCancel}
              className="min-h-[48px] flex-1 items-center justify-center rounded-full bg-neutral-100 active:bg-neutral-200"
              accessibilityLabel="Cancelar"
              accessibilityRole="button"
            >
              <Text className="text-base font-sans-semibold text-neutral-800">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={() => onConfirm(hour, minute)}
              className="min-h-[48px] flex-1 items-center justify-center rounded-full bg-primary-400 active:bg-primary-500"
              accessibilityLabel="Confirmar"
              accessibilityRole="button"
            >
              <Text className="text-base font-sans-semibold text-neutral-900">Confirmar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function TimeColumn({
  label,
  value,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  if (Platform.OS !== "web") {
    return (
      <View className="w-24">
        <WheelPicker min={0} max={max} step={step} value={value} onChange={onChange} />
      </View>
    );
  }

  // Web has no wheel physics, so each digit pair gets its own wrap-around arrows.
  const span = max + step;
  const shift = (delta: number) => onChange((value + delta + span) % span);

  return (
    <View className="items-center" accessibilityRole="adjustable" accessibilityLabel={label}>
      <ArrowButton
        direction="up"
        label={`Aumentar ${label.toLowerCase()}`}
        onPress={() => shift(step)}
      />
      <View className="my-1 w-24 items-center rounded-2xl bg-neutral-100 py-3">
        <Text
          className="text-5xl font-display-bold text-neutral-900"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {pad(value)}
        </Text>
      </View>
      <ArrowButton
        direction="down"
        label={`Diminuir ${label.toLowerCase()}`}
        onPress={() => shift(-step)}
      />
    </View>
  );
}

function ArrowButton({
  direction,
  label,
  onPress,
}: {
  direction: "up" | "down";
  label: string;
  onPress: () => void;
}) {
  const Icon = direction === "up" ? ChevronUp : ChevronDown;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="min-h-[44px] min-w-[64px] items-center justify-center rounded-full active:bg-neutral-100"
    >
      <Icon size={24} color={colors.neutral[500]} />
    </Pressable>
  );
}
