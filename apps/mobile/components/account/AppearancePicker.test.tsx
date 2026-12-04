import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";

const mockSetPreference = jest.fn();
let mockPreference = "system";

jest.mock("@/lib/theme/theme-context", () => ({
  useTheme: () => ({
    preference: mockPreference,
    scheme: "light",
    setPreference: mockSetPreference,
  }),
}));

import { AppearancePicker } from "./AppearancePicker";

beforeEach(() => {
  mockSetPreference.mockClear();
  mockPreference = "system";
});

describe("AppearancePicker", () => {
  test("offers automatic, light and dark", () => {
    render(<AppearancePicker />);
    for (const label of ["Automático", "Claro", "Escuro"])
      expect(screen.getByRole("radio", { name: label })).toBeTruthy();
  });

  test("marks the current preference as checked", () => {
    mockPreference = "dark";
    render(<AppearancePicker />);
    expect(screen.getByRole("radio", { name: "Escuro" }).props.accessibilityState).toMatchObject({
      checked: true,
    });
    expect(
      screen.getByRole("radio", { name: "Automático" }).props.accessibilityState,
    ).toMatchObject({ checked: false });
  });

  test("saves the chosen preference", () => {
    render(<AppearancePicker />);
    fireEvent.press(screen.getByRole("radio", { name: "Escuro" }));
    expect(mockSetPreference).toHaveBeenCalledWith("dark");
  });
});
