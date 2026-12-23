import { compile, type Period } from "@niyamkit/engine";
import { fiscalYear } from "@niyamkit/nepal";
import { describe, expect, it } from "vitest";
import { paramsFrom, type RawParams } from "../src/load.js";
import { isReviewed } from "../src/rules.js";

const official = {
  years: ["2083/84", "2083/84"],
  value: "5",
  status: "official",
  force: "act",
  citations: [{ source: "fa-2083", locator: "s.1" }],
};
const load = (entry: object, more: object = {}) => {
  const label = { en: "a", ne: "क" };
  const file = { "p.param.a": { kind: "money", label, entries: [entry], ...more } };
  return () => paramsFrom(file as unknown as RawParams, "p")("a", "money");
};
const OLD_LAW = [{ source: "ita-2082", locator: "s.1" }];
const cite = (source: string, locator = "s.1") => ({
  ...official,
  citations: [{ source, locator }],
});

describe("the files that people edit", () => {
  it("load when they are right", () => {
    const { entries } = load({ ...official, checked: { by: "A Person", on: "2026-12-31" } })();
    expect(entries[0]).toMatchObject({
      period: { start: "2026-07-17", end: "2027-07-17" },
      checked: { by: "A Person" },
      citations: [{ method: "eye" }],
    });
  });

  it("keep a year closed while one of its values is a gap", () => {
    const reason = { en: "Not read", ne: "पढिएको छैन" };
    const value = { ...official, years: ["2082/83", "2082/83"], citations: OLD_LAW };
    const node = load(value, { gaps: [{ years: ["2083/84", "2083/84"], reason }] })();
    const ruleset = compile("1", [node]);
    expect(isReviewed(ruleset, [node.id], fiscalYear("2082/83") as Period)).toBe(true);
    expect(isReviewed(ruleset, [node.id], fiscalYear("2083/84") as Period)).toBe(false);
  });

  it.each<[string, object, string]>([
    ["a private source called official", cite("baker-tilly-2082"), "No government source"],
    ["last year's law called official", cite("ita-2082"), "No government source"],
    ["a source that is not listed", cite("rumour"), 'Unknown source "rumour"'],
    ["a source without a place in it", cite("fa-2083", ""), "Say where"],
    ["a number instead of text", { ...official, value: 5 }, "p.param.a"],
    ["a status with a slip", { ...official, status: "offical" }, "is not one of"],
    ["a force with a slip", { ...official, force: "law" }, "is not one of"],
    ["a year that does not exist", { ...official, years: ["2070/71", "2083/84"] }, "not covered"],
    ["one year where two are needed", { ...official, years: ["2083/84"] }, 'Give "years"'],
    ["a day without an end", { ...official, years: undefined, from: "2026-12-08" }, 'Give "years"'],
    ["a day that does not exist", { ...official, checked: { by: "A", on: "2026-02-30" } }, "date"],
  ])("are refused for %s", (_, entry, reason) => {
    expect(load(entry)).toThrow(reason);
  });

  it("are refused for a missing value or the wrong kind", () => {
    expect(load(official, { kind: "ratio" })).toThrow("holds a ratio, not a money");
    expect(() => paramsFrom({}, "p")("b", "money")).toThrow("No parameter p.param.b");
  });
});
