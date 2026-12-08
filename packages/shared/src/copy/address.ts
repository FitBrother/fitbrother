/**
 * How the app addresses the user: first name plus the grammatical gender for
 * Portuguese agreement ("pronta"/"pronto"). Gender comes from `profiles.sex`;
 * `other` or unknown falls back to neutral wording, never to the masculine.
 */
export type AddressGender = "masculino" | "feminino" | "neutro";

export type Address = { firstName: string | null; gender: AddressGender };

export function firstNameOf(fullName: string | null | undefined): string | null {
  const first = fullName?.trim().split(/\s+/)[0];
  if (!first) return null;
  return first.charAt(0).toLocaleUpperCase("pt-BR") + first.slice(1);
}

export function genderFromSex(sex: string | null | undefined): AddressGender {
  if (sex === "male") return "masculino";
  if (sex === "female") return "feminino";
  return "neutro";
}

export function addressFor(profile: { full_name?: string | null; sex?: string | null }): Address {
  return { firstName: firstNameOf(profile.full_name), gender: genderFromSex(profile.sex) };
}

/** Picks the variant for the user's gender; neutral copy must avoid gendered words. */
export function byGender<T>(gender: AddressGender, variants: Record<AddressGender, T>): T {
  return variants[gender];
}

/** "Bora começar, Ana!" with a name, "Bora começar!" without one. */
export function withName(sentence: string, firstName: string | null): string {
  if (!firstName) return sentence;
  const match = /^(.*?)([!?.…]*)$/.exec(sentence);
  const [, body = sentence, punctuation = ""] = match ?? [];
  return `${body}, ${firstName}${punctuation}`;
}
