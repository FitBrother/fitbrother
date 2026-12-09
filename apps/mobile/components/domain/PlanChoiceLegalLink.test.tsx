import { describe, expect, jest, test } from "@jest/globals";
import { fireEvent, render } from "@testing-library/react-native";
import * as Linking from "expo-linking";
import { PlanChoice } from "./PlanChoice";

jest.mock("@/lib/legal", () => ({
  legalUrls: { subscriptionUrl: "https://fitbrother.app/assinatura-e-reembolso" },
}));
jest.mock("expo-linking", () => ({ openURL: jest.fn() }));

describe("PlanChoice legal link", () => {
  test("opens the subscription terms page", () => {
    const { getByLabelText } = render(<PlanChoice pending={false} onSubscribe={() => {}} />);
    fireEvent.press(getByLabelText(/assinatura, cancelamento e reembolso/i));
    expect(Linking.openURL).toHaveBeenCalledWith("https://fitbrother.app/assinatura-e-reembolso");
  });
});
