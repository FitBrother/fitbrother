import { describe, expect, it } from "@jest/globals";
import { keyboardInset } from "./keyboard-inset";

describe("keyboardInset", () => {
  it("is zero with the keyboard closed", () => {
    expect(keyboardInset({ layoutHeight: 812, visualHeight: 812, visualOffsetTop: 0 })).toBe(0);
  });

  it("measures how much of the layout bottom the keyboard covers", () => {
    expect(keyboardInset({ layoutHeight: 812, visualHeight: 476, visualOffsetTop: 0 })).toBe(336);
  });

  it("discounts the page the browser already panned up (iOS)", () => {
    expect(keyboardInset({ layoutHeight: 812, visualHeight: 476, visualOffsetTop: 120 })).toBe(216);
  });

  it("ignores small browser-chrome changes and never goes negative", () => {
    expect(keyboardInset({ layoutHeight: 812, visualHeight: 760, visualOffsetTop: 0 })).toBe(0);
    expect(keyboardInset({ layoutHeight: 700, visualHeight: 760, visualOffsetTop: 0 })).toBe(0);
  });
});
