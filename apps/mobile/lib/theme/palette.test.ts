import { describe, expect, it } from "@jest/globals";
import { readFileSync } from "fs";
import { join } from "path";
import { cssVars, darkPalette, lightPalette, paletteFor } from "./palette";

function shape(value: unknown): unknown {
  if (typeof value !== "object" || value === null) return typeof value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
}

function luminance(hex: string): number {
  const linear = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5);
}

function contrast(a: string, b: string): number {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe("palette", () => {
  it("gives both schemes the same tokens", () => {
    expect(shape(darkPalette)).toEqual(shape(lightPalette));
  });

  it("keeps the light scheme on the existing brand values", () => {
    expect(lightPalette.canvas).toBe("#F6F7F5");
    expect(lightPalette.surface).toBe("#FFFFFF");
    expect(lightPalette.neutral[800]).toBe("#1E293B");
    expect(lightPalette.onInverse).toBe("#FFFFFF");
  });

  it("builds the dark scheme on pure black with carbon cards", () => {
    expect(darkPalette.canvas).toBe("#000000");
    expect(darkPalette.surface).toBe("#191919");
    expect(darkPalette.neutral[200]).toBe("#2A2A2A");
    expect(darkPalette.neutral[900]).toBe("#FFFFFF");
    expect(darkPalette.onInverse).toBe("#000000");
  });

  it("keeps brand accents and fixed colors identical across schemes", () => {
    for (const p of [lightPalette, darkPalette]) {
      expect(p.primary[400]).toBe("#06D59F");
      expect(p.ink).toBe("#04100C");
      expect(p.white).toBe("#FFFFFF");
    }
  });

  it.each([
    ["neutral-800", darkPalette.neutral[800]],
    ["neutral-600", darkPalette.neutral[600]],
    ["neutral-500", darkPalette.neutral[500]],
    ["primary-600", darkPalette.primary[600]],
    ["primary-700", darkPalette.primary[700]],
    ["danger-500", darkPalette.danger[500]],
    ["protein-600", darkPalette.protein[600]],
  ])("dark %s text passes AA on cards", (_, color) => {
    expect(contrast(color, darkPalette.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("returns the palette for a scheme", () => {
    expect(paletteFor("dark")).toBe(darkPalette);
    expect(paletteFor("light")).toBe(lightPalette);
  });

  it("flattens a palette into rgb channel variables", () => {
    const vars = cssVars(lightPalette);
    expect(vars["--color-neutral-800"]).toBe("30 41 59");
    expect(vars["--color-canvas"]).toBe("246 247 245");
    expect(vars["--color-on-inverse"]).toBe("255 255 255");
  });

  it("seeds global.css with every light variable", () => {
    const css = readFileSync(join(__dirname, "../../global.css"), "utf8");
    for (const [name, value] of Object.entries(cssVars(lightPalette))) {
      expect(css).toContain(`${name}: ${value};`);
    }
  });
});
