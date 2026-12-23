import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const [light = "", dark = ""] = [...css.matchAll(/:root \{([^}]*)\}/g)].map(([, body]) => body);
const colours = (body: string) =>
  Object.fromEntries(
    [...body.matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map(([, name, hex]) => [name, hex]),
  );

/** As WCAG 2 defines it. */
const brightness = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [low = 0, high = 0] = [brightness(a), brightness(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

describe.each([
  ["light", light],
  ["dark", dark],
])("the %s colours", (_, body) => {
  const found = colours(body);
  it.each([
    ["ink", "paper"],
    ["ink", "card"],
    ["quiet", "paper"],
    ["quiet", "card"],
    ["brand", "paper"],
    ["brand", "card"],
    ["on-brand", "brand"],
    ["warn", "warn-paper"],
    ["ink", "warn-paper"],
    ["bad", "card"],
    ["bad", "paper"],
  ])("%s can be read on %s", (text, paper) => {
    expect(contrast(found[text] ?? "", found[paper] ?? "")).toBeGreaterThanOrEqual(4.5);
  });
});
