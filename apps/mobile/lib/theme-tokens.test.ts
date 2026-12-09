import { describe, expect, test } from "@jest/globals";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

// CLAUDE.md UI rule 7: dark mode comes from tokens, so a hard-coded light
// color or a `dark:` variant silently breaks one of the two themes.
const ROOT = resolve(__dirname, "..");

/** Files allowed a solid `bg-white`, and why. */
const WHITE_EXCEPTIONS: Record<string, string> = {
  "components/domain/AvatarCropper.tsx":
    "Zoom buttons float over the photo on a black overlay and must stay white in both themes.",
};

function walkTsx(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walkTsx(full);
    return full.endsWith(".tsx") && !full.endsWith(".test.tsx") ? [full] : [];
  });
}

const files = ["app", "components"].flatMap((dir) => walkTsx(join(ROOT, dir)));

describe("theme tokens", () => {
  test("no component uses a dark: variant", () => {
    const offenders = files.filter((f) => /["'`\s]dark:[a-z]/.test(readFileSync(f, "utf8")));
    expect(offenders.map((f) => relative(ROOT, f))).toEqual([]);
  });

  test("solid backgrounds use bg-surface instead of bg-white", () => {
    const offenders = files
      .map((f) => relative(ROOT, f))
      .filter((rel) => !(rel in WHITE_EXCEPTIONS))
      .filter((rel) => /\bbg-white(?![/\w-])/.test(readFileSync(join(ROOT, rel), "utf8")));
    expect(offenders).toEqual([]);
  });
});
