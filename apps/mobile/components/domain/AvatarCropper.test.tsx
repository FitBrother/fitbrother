import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { AvatarCropper } from "./AvatarCropper";

const mockRecortar = jest.fn(async (_args: unknown) => "file://recortada.jpg");
jest.mock("@/lib/media/crop-image", () => ({
  recortarFoto: (args: unknown) => mockRecortar(args),
}));
jest.mock("@/lib/media/measure-image", () => ({
  medirImagem: async () => ({ width: 1200, height: 800 }),
}));
// O editor de gestos não roda em jest; o que importa aqui é o enquadramento
// que ele devolve chegar no recorte.
jest.mock("./PhotoAdjuster", () => ({
  PhotoAdjuster: ({ value }: { value: { scale: number } }) => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    return <Text>{`zoom ${value.scale}`}</Text>;
  },
}));

describe("AvatarCropper", () => {
  beforeEach(() => {
    mockRecortar.mockClear();
  });

  test("Usar foto recorta em 1:1 com 512px e devolve o uri recortado", async () => {
    const onConfirm = jest.fn<(uri: string) => void>();
    const { getByText } = render(
      <AvatarCropper uri="file://original.jpg" onCancel={() => {}} onConfirm={onConfirm} />,
    );
    await act(async () => {
      fireEvent.press(getByText("Usar foto"));
    });
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("file://recortada.jpg"));
    expect(mockRecortar).toHaveBeenCalledWith(
      expect.objectContaining({
        uri: "file://original.jpg",
        aspect: 1,
        larguraFinal: 512,
        natural: { width: 1200, height: 800 },
      }),
    );
  });

  test("botões de zoom mudam o enquadramento e respeitam os limites", () => {
    const { getByLabelText, getByText } = render(
      <AvatarCropper uri="file://original.jpg" onCancel={() => {}} onConfirm={() => {}} />,
    );
    fireEvent.press(getByLabelText("Diminuir zoom"));
    expect(getByText("zoom 1")).toBeTruthy();
    fireEvent.press(getByLabelText("Aumentar zoom"));
    expect(getByText("zoom 1.5")).toBeTruthy();
  });

  test("Cancelar chama onCancel sem recortar", () => {
    const onCancel = jest.fn();
    const { getByText } = render(
      <AvatarCropper uri="file://original.jpg" onCancel={onCancel} onConfirm={() => {}} />,
    );
    fireEvent.press(getByText("Cancelar"));
    expect(onCancel).toHaveBeenCalled();
    expect(mockRecortar).not.toHaveBeenCalled();
  });

  test("sem uri não renderiza nada", () => {
    const { queryByText } = render(
      <AvatarCropper uri={null} onCancel={() => {}} onConfirm={() => {}} />,
    );
    expect(queryByText("Usar foto")).toBeNull();
  });
});
