import React from "react";
import { ActivityIndicator, Pressable, Text, View, type PressableProps } from "react-native";

import { colors } from "@/lib/colors";

// ─── Types ────────────────────────────────────────────────────────────────────

type ButtonVariant = "primary" | "dark" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "style"> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

// ─── Style Maps ───────────────────────────────────────────────────────────────

// NativeWind v4 (SDK 54) no longer accepts a `className` callback on Pressable.
// Pressed-state colours are now expressed with the `active:` modifier so the
// styles can be resolved at parse time.
const containerStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary-400 border-transparent active:bg-primary-500",
  dark: "bg-neutral-900 border-transparent active:bg-neutral-700",
  outline: "bg-transparent border border-neutral-200 active:bg-neutral-100",
  ghost: "bg-transparent border-transparent active:bg-neutral-100",
};

const containerDisabledStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary-200 border-transparent",
  dark: "bg-neutral-400 border-transparent",
  outline: "bg-transparent border border-neutral-200 opacity-50",
  ghost: "bg-transparent border-transparent opacity-50",
};

const labelStyles: Record<ButtonVariant, string> = {
  primary: "text-neutral-900",
  dark: "text-on-inverse",
  outline: "text-neutral-800",
  ghost: "text-primary-400",
};

const sizeContainerStyles: Record<ButtonSize, string> = {
  // 44 e não 40: 40 ficava abaixo do alvo de toque mínimo de 44pt exigido pela
  // CLAUDE.md, e 44 é a altura de controle do app (barra de abas, avatar, pill
  // de ofensivas).
  sm: "h-[44px] px-4",
  md: "h-[52px] px-6",
  lg: "h-[60px] px-8",
};

const sizeLabelStyles: Record<ButtonSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function Button({
  label,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = "",
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const variantStyle = isDisabled ? containerDisabledStyles[variant] : containerStyles[variant];

  return (
    <Pressable
      disabled={isDisabled}
      className={`rounded-full flex-row items-center justify-center ${sizeContainerStyles[size]} ${variantStyle} ${className}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === "primary"
              ? colors.neutral[900]
              : variant === "outline" || variant === "ghost"
                ? colors.primary[400]
                : colors.neutral[50]
          }
        />
      ) : (
        <>
          {leftIcon && <View className="mr-2">{leftIcon}</View>}
          <Text className={`font-sans-semibold ${sizeLabelStyles[size]} ${labelStyles[variant]}`}>
            {label}
          </Text>
          {rightIcon && <View className="ml-2">{rightIcon}</View>}
        </>
      )}
    </Pressable>
  );
}

/*
─── Usage Examples ─────────────────────────────────────────────────────────────

import { Button } from "@/components/Button";
import { ArrowRight } from "lucide-react-native";

// Primary CTA (Get Started →)
<Button
  label="Get Started"
  variant="primary"
  rightIcon={<ArrowRight size={18} color="#fff" />}
  onPress={() => router.push("/onboarding")}
/>

// Dark (Sign In With Google)
<Button label="Sign In With Google" variant="dark" onPress={handleGoogleSignIn} />

// Outline (Skipped)
<Button label="Skipped" variant="outline" size="sm" onPress={handleSkip} />

// Ghost / Link (Sign Up)
<Button label="Sign Up" variant="ghost" onPress={() => router.push("/signup")} />

// Loading state
<Button label="Sign In" variant="primary" loading={isSubmitting} onPress={handleSubmit} />

// Disabled state
<Button label="Sign Up" variant="primary" disabled={!isFormValid} onPress={handleSubmit} />
*/
