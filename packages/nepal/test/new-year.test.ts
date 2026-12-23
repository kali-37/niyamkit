import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { addYear, type Files } from "../scripts/add-year.js";

const folder = new URL("../src/data/", import.meta.url);
const names = readdirSync(folder).filter((name) => name !== "sources.json");
const files: Files = Object.fromEntries(
  names.map((name) => [name, JSON.parse(readFileSync(new URL(name, folder), "utf8"))]),
);
const years = files["fiscal-years.json"] as Record<string, { end: string }>;
const [last, { end: start }] = Object.entries(years).at(-1) as [string, { end: string }];
const next = `${Number(last.slice(0, 4)) + 1}/${Number(last.slice(5)) + 1}`;
const yearAfter = (day: string): string => `${Number(day.slice(0, 4)) + 1}${day.slice(4)}`;

describe("pnpm new-year", () => {
  it("opens the year with a gap for every value and copies no number", () => {
    const added = addYear(files, next, yearAfter(start));
    expect(added["fiscal-years.json"]?.[next]).toEqual({ start, end: yearAfter(start) });
    for (const [name, content] of Object.entries(files)) {
      if (name === "fiscal-years.json") continue;
      for (const [id, param] of Object.entries(content)) {
        const after = added[name]?.[id] as { entries: unknown; gaps: { years: string[] }[] };
        expect(after.entries).toEqual((param as { entries: unknown }).entries);
        expect(after.gaps.at(-1)?.years, id).toEqual([next, next]);
      }
    }
  });

  it.each([
    ["2090/91", yearAfter(start), "The next year is"],
    [next, start, "not about a year"],
    [next, "soon", "not about a year"],
  ])("refuses %s until %s", (name, end, reason) => {
    expect(() => addYear(files, name, end)).toThrow(reason);
  });
});
