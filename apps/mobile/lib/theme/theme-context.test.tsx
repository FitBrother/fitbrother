import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { act, render, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";

let mockStored: string | null = null;
let mockSyncStored: string | null | undefined = undefined;
let mockSystem: "light" | "dark" | null = "light";
const mockSave = jest.fn(async (value: string) => {
  mockStored = value;
});

jest.mock("./theme-storage", () => ({
  loadPreference: async () => mockStored,
  readPreferenceSync: () => mockSyncStored,
  savePreference: (value: string) => mockSave(value),
}));

jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({
  __esModule: true,
  default: () => mockSystem,
}));

import { applyScheme, colors } from "@/lib/colors";
import { ThemeProvider, useTheme } from "./theme-context";

let api: ReturnType<typeof useTheme> | undefined;

function Probe() {
  api = useTheme();
  return <Text>{`${api.preference}:${api.scheme}:${colors.surface}`}</Text>;
}

function mount() {
  return render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  mockStored = null;
  mockSyncStored = undefined;
  mockSystem = "light";
  mockSave.mockClear();
});

afterEach(() => applyScheme("light"));

describe("ThemeProvider", () => {
  test("follows the system scheme by default", async () => {
    mockSystem = "dark";
    mount();
    expect(await screen.findByText("system:dark:#191919")).toBeTruthy();
  });

  test("restores an explicit choice over the system", async () => {
    mockStored = "light";
    mockSystem = "dark";
    mount();
    expect(await screen.findByText("light:light:#FFFFFF")).toBeTruthy();
  });

  test("switches scheme and persists a new choice", async () => {
    mount();
    await screen.findByText("system:light:#FFFFFF");
    act(() => api!.setPreference("dark"));
    expect(await screen.findByText("dark:dark:#191919")).toBeTruthy();
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith("dark"));
  });

  test("paints the stored scheme on the first frame when storage is synchronous", () => {
    mockSyncStored = "dark";
    mount();
    expect(screen.getByText("dark:dark:#191919")).toBeTruthy();
  });
});
