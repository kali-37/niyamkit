import {
  add,
  compare,
  compareMoney,
  covers,
  decode,
  encode,
  formatMoney,
  formatRatio,
  isoDate,
  money,
  multiply,
  overlaps,
  parseMoney,
  parseRatio,
  period,
  ratio,
  roundMoney,
  roundToInteger,
  rupees,
  subtract,
} from "@niyamkit/engine";
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

const ratios = fc
  .tuple(fc.bigInt({ min: -(10n ** 12n), max: 10n ** 12n }), fc.bigInt({ min: 1n, max: 10n ** 6n }))
  .map(([num, den]) => ratio(num, den));

describe("ratio", () => {
  it("keeps lowest terms and a positive denominator", () => {
    expect(ratio(2n, -4n)).toEqual({ num: -1n, den: 2n });
    expect(ratio(0n, 5n)).toEqual({ num: 0n, den: 1n });
    expect(() => ratio(1n, 0n)).toThrow(RangeError);
  });

  it("obeys the laws of arithmetic", async () => {
    await fc.assert(
      fc.property(ratios, ratios, ratios, (a, b, c) => {
        expect(add(a, b)).toEqual(add(b, a));
        expect(add(add(a, b), c)).toEqual(add(a, add(b, c)));
        expect(multiply(a, add(b, c))).toEqual(add(multiply(a, b), multiply(a, c)));
        expect(subtract(add(a, b), b)).toEqual(a);
        expect(compare(a, b)).toBe(-compare(b, a) + 0);
      }),
    );
  });

  it("reads back what it writes", async () => {
    await fc.assert(
      fc.property(ratios, (a) => {
        expect(parseRatio(formatRatio(a))).toEqual(a);
      }),
    );
  });

  it.each([
    ["0.27", 27n, 100n],
    ["-3", -3n, 1n],
    ["1/3", 1n, 3n],
    ["-0.0025", -1n, 400n],
  ])("parses %s", (text, num, den) => expect(parseRatio(text)).toEqual({ num, den }));

  it.each(["", "1e5", "0x10", " 1", "1.", ".5", "1/0", "NaN", "९", "1".repeat(41)])(
    "refuses %j",
    (text) => expect(() => parseRatio(text)).toThrow(),
  );

  it.each([
    ["5/2", 2n, 3n, 3n],
    ["-5/2", -3n, -2n, -2n],
    ["7/3", 2n, 3n, 2n],
    ["-7/3", -3n, -2n, -2n],
    ["4", 4n, 4n, 4n],
  ])("rounds %s down, up and half up", (text, floor, ceil, halfUp) => {
    const value = parseRatio(text);
    expect(roundToInteger(value, "floor")).toBe(floor);
    expect(roundToInteger(value, "ceil")).toBe(ceil);
    expect(roundToInteger(value, "halfUp")).toBe(halfUp);
  });
});

describe("money", () => {
  it("is exact where floating point is not", () => {
    const tenPaisa = parseMoney("0.10").paisa;
    const sum = money(add(add(tenPaisa, tenPaisa), tenPaisa));
    expect(compareMoney(sum, parseMoney("0.30"))).toBe(0);
  });

  it.each(["-1", "1,000", "1.005", "12345678901234", "", "1e3", "१००"])("refuses %j", (text) =>
    expect(() => parseMoney(text)).toThrow(SyntaxError),
  );

  it("formats rupees with two decimals", () => {
    expect(formatMoney(rupees(1_245_000))).toBe("1245000.00");
    expect(formatMoney(parseMoney("0.05"))).toBe("0.05");
    expect(formatMoney(money(ratio(-5n)))).toBe("-0.05");
    expect(formatMoney(money(ratio(1n, 2n)))).toBe("0.01");
  });

  it("rounds only when told how", () => {
    const amount = parseMoney("10.50");
    expect(formatMoney(roundMoney(amount, "rupee", "floor"))).toBe("10.00");
    expect(formatMoney(roundMoney(amount, "rupee", "halfUp"))).toBe("11.00");
    expect(formatMoney(roundMoney(money(ratio(1n, 3n)), "paisa", "ceil"))).toBe("0.01");
  });
});

describe("period", () => {
  it.each(["2026-02-30", "2026-2-3", "tomorrow", "2026-13-01"])("refuses %s", (text) =>
    expect(() => isoDate(text)).toThrow(SyntaxError),
  );

  it("includes the first day and excludes the last", () => {
    const year = period("2026-07-17", "2027-07-17");
    expect(covers(year, period("2026-07-17", "2026-07-18"))).toBe(true);
    expect(covers(year, period("2027-07-16", "2027-07-18"))).toBe(false);
    expect(overlaps(year, period("2027-07-17", "2027-07-18"))).toBe(false);
    expect(() => period("2026-07-17", "2026-07-17")).toThrow(RangeError);
  });
});

describe("codec", () => {
  it.each([
    ["money", 100],
    ["ratio", 0.1],
    ["int", "1.5"],
    ["int", "-1"],
    ["int", "1234567890"],
    ["bool", "true"],
    ["code", "x".repeat(65)],
    ["bands", "none"],
  ] as const)("refuses a %s given as %j", (kind, raw) => {
    expect(() => decode(kind, raw)).toThrow();
  });

  it.each([
    ["money", "12.30"],
    ["ratio", "0.1"],
    ["int", "42"],
    ["bool", true],
    ["bool", false],
    ["code", "metro"],
    ["code", "x".repeat(64)],
    [
      "bands",
      [
        { upTo: "100.00", rate: "0.01" },
        { upTo: null, rate: "0.1" },
      ],
    ],
  ] as const)("reads back a %s", (kind, raw) => {
    expect(encode(kind, decode(kind, raw))).toEqual(raw);
  });
});
