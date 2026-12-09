import { describe, expect, it } from "vitest";
import { addressFor, byGender, firstNameOf, genderFromSex, withName } from "./address.js";

describe("firstNameOf", () => {
  it("takes the first word and capitalizes it", () => {
    expect(firstNameOf("  ana clara souza ")).toBe("Ana");
    expect(firstNameOf("Pedro")).toBe("Pedro");
  });

  it("is null without a usable name", () => {
    expect(firstNameOf("")).toBeNull();
    expect(firstNameOf("   ")).toBeNull();
    expect(firstNameOf(null)).toBeNull();
    expect(firstNameOf(undefined)).toBeNull();
  });
});

describe("genderFromSex", () => {
  it("maps the profile sex and falls back to neutral", () => {
    expect(genderFromSex("male")).toBe("masculino");
    expect(genderFromSex("female")).toBe("feminino");
    expect(genderFromSex("other")).toBe("neutro");
    expect(genderFromSex(null)).toBe("neutro");
  });
});

describe("addressFor", () => {
  it("combines name and gender", () => {
    expect(addressFor({ full_name: "Ana Souza", sex: "female" })).toEqual({
      firstName: "Ana",
      gender: "feminino",
    });
  });
});

describe("byGender", () => {
  it("picks the variant for the gender", () => {
    const ready = { masculino: "pronto", feminino: "pronta", neutro: "tudo certo" };
    expect(byGender("feminino", ready)).toBe("pronta");
    expect(byGender("neutro", ready)).toBe("tudo certo");
  });
});

describe("withName", () => {
  it("adds the name before the final punctuation", () => {
    expect(withName("Bora começar!", "Ana")).toBe("Bora começar, Ana!");
    expect(withName("Um ano inteiro comigo?", "Pedro")).toBe("Um ano inteiro comigo, Pedro?");
    expect(withName("Oi", "Bia")).toBe("Oi, Bia");
  });

  it("keeps the sentence as is without a name", () => {
    expect(withName("Bora começar!", null)).toBe("Bora começar!");
  });
});
