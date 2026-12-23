import { ratio } from "@niyamkit/engine";
import { describe, expect, it } from "vitest";
import { groupDigits, perMonth, plainNumber, scaleMoney, showValue } from "../src/format.js";

describe("numbers as people type them", () => {
  it.each([
    ["12,00,000", "1200000"],
    ["१२,००,०००", "1200000"],
    [" Rs. 1 200.50 ", "1200.50"],
    ["रु ५००", "500"],
    ["12,00,000/-", "1200000"],
    ["500 /-", "500"],
    ["12 lakh", "12lakh"],
    ["", ""],
  ])("reads %j", (typed, plain) => expect(plainNumber(typed)).toBe(plain));
});

describe("numbers as the page shows them", () => {
  it.each([
    ["0.00", "0"],
    ["999", "999"],
    ["1000", "1,000"],
    ["1245000.00", "12,45,000"],
    ["10000000", "1,00,00,000"],
    ["1234567.89", "12,34,567.89"],
  ])("groups %s", (digits, grouped) => expect(groupDigits(digits)).toBe(grouped));

  it.each([
    ["ratio", "0.01", "1%"],
    ["ratio", "0.0025", "0.25%"],
    ["ratio", "0.6", "60%"],
    ["ratio", "1/3", "1/3"],
    ["money", "7500.00", "Rs 7,500"],
    ["code", "d02", "D-02, tax on turnover"],
    ["int", "70", "70"],
    ["bool", true, "Yes"],
    [
      "bands",
      [
        { upTo: "1000000.00", rate: "0.01" },
        { upTo: null, rate: "0.29" },
      ],
      "Up to Rs 10,00,000: 1%; Above that: 29%",
    ],
  ])("shows a %s", (kind, value, shown) => {
    const choices = [{ code: "d02", label: { en: "D-02, tax on turnover", ne: "D-02" } }];
    expect(showValue({ kind, choices }, value, "en")).toBe(shown);
  });

  it("shows the bands in Nepali word order", () => {
    const bands = [
      { upTo: "1000000.00", rate: "0.01" },
      { upTo: null, rate: "0.29" },
    ];
    const shown = showValue({ kind: "bands" }, bands, "ne");
    expect(shown).toBe("रु 10,00,000 सम्म: 1%; त्योभन्दा माथि: 29%");
  });
});

describe("amounts for other spans of time", () => {
  it("multiplies and divides exactly, and leaves mistakes alone", () => {
    expect(scaleMoney("33333.33", ratio(12n))).toBe("399999.96");
    expect(perMonth("30000.00")).toBe("2500.00");
    expect(scaleMoney("12lakh", ratio(12n))).toBe("12lakh");
  });
});
