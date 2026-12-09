import { router } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Text, type TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/Button";
import { GoogleIcon } from "@/components/domain/GoogleIcon";
import { Input } from "@/components/Input";
import { LogoHomeLink } from "@/components/LogoHomeLink";
import { PasswordInput } from "@/components/PasswordInput";
import { friendlyAuthError } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { authenticateWithOAuth, type OAuthProvider } from "@/lib/oauth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInput>(null);

  const normalizedEmail = email.trim().toLowerCase();
  const emailValid = EMAIL_RE.test(normalizedEmail);
  const canSubmit = emailValid && password.length >= 6 && !loading;

  async function handleSubmit() {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    setLoading(false);
    if (error) {
      setError(friendlyAuthError(error));
      return;
    }
    router.replace("/");
  }

  async function handleOAuth(provider: OAuthProvider) {
    setLoading(true);
    setError(null);
    try {
      await authenticateWithOAuth(provider);
      router.replace("/");
    } catch (e) {
      if (e instanceof Error && e.message === "oauth_cancelled") return;
      setError("Não foi possível entrar com Google.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-neutral-50" edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="w-full flex-1 p-5 pt-12 md:mx-auto md:max-w-[440px]">
          <LogoHomeLink height={28} className="mb-8" />
          <Text className="mb-2 text-3xl font-display-bold text-neutral-800">
            Que bom te ver de novo
          </Text>
          <Text className="mb-8 text-base font-sans text-neutral-600">
            Entre com seu e-mail e senha
          </Text>

          <View className="gap-3">
            <Input
              label="E-mail"
              value={email}
              onChangeText={setEmail}
              onBlur={() => setEmailTouched(true)}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              keyboardType="email-address"
              inputMode="email"
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="voce@exemplo.com"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              submitBehavior="submit"
              error={
                emailTouched && !emailValid && email.length > 0 ? "E-mail inválido" : undefined
              }
            />
            <PasswordInput
              ref={passwordRef}
              label="Senha"
              value={password}
              onChangeText={setPassword}
              autoComplete="password"
              textContentType="password"
              placeholder="••••••••"
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
            />
            <Text
              className="self-end text-sm font-sans-medium text-primary-400"
              onPress={() => router.push("/(auth)/forgot-password")}
              accessibilityRole="button"
              suppressHighlighting
            >
              Esqueceu sua senha?
            </Text>
          </View>

          {error && (
            <View className="mt-3 rounded-xl border border-danger-600 bg-danger-50 p-3">
              <Text className="text-sm font-sans text-danger-600">{error}</Text>
            </View>
          )}

          <View className="mt-6 gap-3">
            <Button
              label="Entrar"
              variant="primary"
              disabled={!canSubmit}
              loading={loading}
              onPress={handleSubmit}
            />
            <Button
              label="Entrar com Google"
              variant="outline"
              leftIcon={<GoogleIcon />}
              disabled={loading}
              onPress={() => handleOAuth("google")}
            />
            {/* `router.back()` não funcionava para quem abre /sign-in direto
                pela URL na web — não há histórico para voltar. `replace` leva
                sempre para o welcome, sem empilhar welcome → sign-in → welcome. */}
            <Button
              label="Ainda não tenho conta"
              variant="ghost"
              disabled={loading}
              onPress={() => router.replace("/(auth)/welcome")}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
