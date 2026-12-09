import { Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Modal, Pressable, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/Button";
import { PhotoAdjuster } from "@/components/domain/PhotoAdjuster";
import { colors } from "@/lib/colors";
import { ENQUADRAMENTO_PADRAO, ZOOM_MAXIMO, type Enquadramento } from "@/lib/media/crop";
import { recortarFoto } from "@/lib/media/crop-image";
import { medirImagem } from "@/lib/media/measure-image";

/** 512px cobre o maior uso do avatar (perfil, 96pt @3x) sem pesar no Storage. */
const LARGURA_AVATAR = 512;
const PASSO_ZOOM = 0.5;

/**
 * Recorte do avatar antes do upload. Existe porque o `allowsEditing` do
 * expo-image-picker não faz nada na web, e a web é onde o app lança primeiro;
 * no nativo também passa por aqui, para o recorte ser o mesmo nas duas.
 *
 * O quadro é o próprio círculo do avatar: o que aparece aqui é o que vai ser
 * exibido. A mecânica de arrastar/aproximar é a do `PhotoAdjuster` do post.
 */
export function AvatarCropper({
  uri,
  onCancel,
  onConfirm,
}: {
  /** null = fechado. */
  uri: string | null;
  onCancel: () => void;
  onConfirm: (croppedUri: string) => void | Promise<void>;
}) {
  const { width } = useWindowDimensions();
  const lado = Math.min(width - 32, 360);
  const [enquadramento, setEnquadramento] = useState<Enquadramento>(ENQUADRAMENTO_PADRAO);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Foto nova começa centralizada, sem herdar o zoom da anterior.
  useEffect(() => {
    setEnquadramento(ENQUADRAMENTO_PADRAO);
    setErro(null);
  }, [uri]);

  if (!uri) return null;

  const zoom = (delta: number) =>
    setEnquadramento((e) => ({
      ...e,
      scale: Math.min(ZOOM_MAXIMO, Math.max(1, e.scale + delta)),
    }));

  async function confirmar() {
    if (!uri) return;
    setSalvando(true);
    setErro(null);
    try {
      const recortada = await recortarFoto({
        uri,
        natural: await medirImagem(uri),
        aspect: 1,
        enquadramento,
        larguraFinal: LARGURA_AVATAR,
      });
      await onConfirm(recortada);
    } catch {
      setErro("Não foi possível recortar a foto. Tente outra imagem.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onCancel}>
      <SafeAreaView className="flex-1 bg-neutral-50">
        <View className="mx-auto w-full max-w-[560px] flex-1 px-4 py-6">
          <Text className="font-display-semibold text-2xl text-neutral-900">Ajuste sua foto</Text>
          <Text className="mt-1 font-sans text-sm text-neutral-500">
            Arraste para centralizar e use dois dedos ou os botões para aproximar.
          </Text>

          <View className="flex-1 items-center justify-center gap-6">
            <View style={{ width: lado }}>
              <PhotoAdjuster
                uri={uri}
                aspect={1}
                radius={lado / 2}
                value={enquadramento}
                onChange={setEnquadramento}
              />
            </View>

            <View className="flex-row items-center gap-4">
              <Pressable
                onPress={() => zoom(-PASSO_ZOOM)}
                disabled={enquadramento.scale <= 1}
                accessibilityRole="button"
                accessibilityLabel="Diminuir zoom"
                className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white disabled:opacity-40"
              >
                <Minus size={20} color={colors.neutral[700]} />
              </Pressable>
              <Pressable
                onPress={() => zoom(PASSO_ZOOM)}
                disabled={enquadramento.scale >= ZOOM_MAXIMO}
                accessibilityRole="button"
                accessibilityLabel="Aumentar zoom"
                className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white disabled:opacity-40"
              >
                <Plus size={20} color={colors.neutral[700]} />
              </Pressable>
            </View>

            {erro ? (
              <Text className="text-center font-sans-medium text-sm text-danger-500">{erro}</Text>
            ) : null}
          </View>

          <View className="gap-2">
            <Button
              label="Usar foto"
              size="lg"
              loading={salvando}
              disabled={salvando}
              onPress={() => void confirmar()}
              accessibilityRole="button"
            />
            <Button
              label="Cancelar"
              variant="ghost"
              size="md"
              disabled={salvando}
              onPress={onCancel}
              accessibilityRole="button"
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
