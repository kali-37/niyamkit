import {
  type AnyNode,
  compile,
  type Entry,
  evaluate,
  formatMoney,
  formula,
  type Input,
  input,
  inputsFor,
  type Kind,
  type Money,
  type Param,
  parseMoney,
  parseRatio,
  period,
  rupees,
  type Source,
  sensitivities,
  type Value,
  type ValueMap,
  variable,
} from "@niyamkit/engine";
import { describe, expect, it } from "vitest";

const label = { en: "test", ne: "परीक्षण" };
const say = (en: string) => ({ en, ne: "परीक्षण" });
const [Y1, Y2, BOTH] = [
  period("2024-01-01", "2025-01-01"),
  period("2025-01-01", "2026-01-01"),
  period("2024-01-01", "2026-01-01"),
];
const source: Source = {
  id: "act",
  title: "Test Act",
  publisher: "Test",
  url: "https://example.org",
  readOn: Y1.start,
  method: "eye",
  currentUntil: Y2.end,
};
const entry = <K extends Kind>(value: ValueMap[K], more: Partial<Entry<K>> = {}): Entry<K> => ({
  period: BOTH,
  value,
  status: "official",
  force: "act",
  citations: [{ source, locator: "s.1", method: "eye" }],
  ...more,
});
const param = <K extends Kind>(
  id: string,
  kind: K,
  entries: readonly Entry<K>[],
  gaps: Param["gaps"] = [],
): Param<K> => ({ node: "param", id, kind, label, entries, gaps });

const pay = input("pay", "money", label);
const bonus = input("bonus", "money", label, {
  ifOmitted: { value: rupees(0), note: say("Taken as zero") },
});
const rate = param("rate", "ratio", [
  entry(parseRatio("0.1"), { period: Y1 }),
  entry(parseRatio("0.2"), {
    period: Y2,
    status: "disputed",
    alternatives: [{ value: parseRatio("0.3"), why: say("Another reading") }],
  }),
]);
const taxOn = (deps: { pay: Input<"money">; bonus: Input<"money">; rate: Param<"ratio"> }) =>
  variable("tax", "money", label, [
    formula("money", {
      period: BOTH,
      law: "s.1",
      deps,
      run: (get, op) =>
        op.times(say("Tax"), op.sum(say("Pay and bonus"), get.pay(), get.bonus()), get.rate()),
    }),
  ]);
const tax = taxOn({ pay, bonus, rate });
const rules = compile("test", [tax]);
const given = (values: Record<string, Value>): ReadonlyMap<string, Value> =>
  new Map(Object.entries(values));
const ask = (inputs: Record<string, Value>, when = Y1) =>
  evaluate(rules, { targets: ["tax"], period: when, inputs: given(inputs) });

describe("evaluate", () => {
  it("computes the target and explains it", () => {
    const outcome = ask({ pay: rupees(1000) });
    if (!outcome.ok) throw new Error(outcome.error.code);
    expect(formatMoney(outcome.values.get("tax") as Money)).toBe("100.00");
    expect(outcome).toMatchObject({ status: "official", omitted: ["bonus"], unread: [] });
    expect(outcome.trace.map(({ op }) => op)).toEqual(["sum", "times"]);
    expect(outcome.used.map(({ param: { id } }) => id)).toEqual(["rate"]);
  });

  it("uses the law in force and carries its doubt into the result", () => {
    expect(ask({ pay: rupees(1000) }, Y2)).toMatchObject({ ok: true, status: "disputed" });
  });

  it("shows what the other reading would give", () => {
    const request = { targets: ["tax"], period: Y2, inputs: given({ pay: rupees(1000) }) };
    const result = evaluate(rules, request);
    if (!result.ok) throw new Error(result.error.code);
    const [other] = sensitivities(rules, request, result);
    if (!other?.outcome.ok) throw new Error("No alternative");
    expect(formatMoney(other.outcome.values.get("tax") as Money)).toBe("300.00");
  });

  it("refuses a period in which the law changes", () => {
    expect(ask({ pay: rupees(1) }, BOTH)).toMatchObject({
      ok: false,
      error: { code: "LAW_CHANGES_WITHIN_PERIOD", id: "rate" },
    });
  });

  it("never carries a value past its end date", () => {
    const later = period("2026-01-01", "2027-01-01");
    expect(ask({ pay: rupees(1) }, later)).toMatchObject({
      ok: false,
      error: { code: "NO_LAW_FOR_PERIOD" },
    });
  });

  it.each([
    [{}, "MISSING_INPUT"],
    [{ pay: rupees(1), nonsense: true }, "UNKNOWN_ID"],
    [{ pay: rupees(1), rate: parseRatio("0") }, "INVALID_INPUT"],
    [{ pay: "1" }, "INVALID_INPUT"],
    [{ pay: true }, "INVALID_INPUT"],
  ])("rejects bad inputs %#", (inputs, code) => {
    expect(ask(inputs)).toMatchObject({ ok: false, error: { code } });
  });

  it("tells a hole between two spans from a change of the law", () => {
    const holed = param("rate", "ratio", [
      entry(parseRatio("0.1"), { period: period("2024-01-01", "2024-06-01") }),
      entry(parseRatio("0.1"), { period: period("2024-07-01", "2025-01-01") }),
    ]);
    const outcome = evaluate(compile("hole", [taxOn({ pay, bonus, rate: holed })]), {
      targets: ["tax"],
      period: Y1,
      inputs: given({ pay: rupees(1) }),
    });
    expect(outcome).toMatchObject({ ok: false, error: { code: "NO_LAW_FOR_PERIOD" } });
  });

  it("names the law behind each formula", () => {
    const outcome = ask({ pay: rupees(1) });
    expect(outcome.ok && outcome.laws.map(({ variable: { id }, law }) => [id, law])).toEqual([
      ["tax", "s.1"],
    ]);
  });

  it("replaces only values of the law when asked what if", () => {
    const what = (id: string, value: Value) =>
      evaluate(rules, {
        targets: ["tax"],
        period: Y1,
        inputs: given({ pay: rupees(1000) }),
        overrides: new Map([[id, value]]),
      });
    expect(what("rate", parseRatio("0.5"))).toMatchObject({ ok: true });
    expect(what("tax", rupees(1))).toMatchObject({ error: { code: "INVALID_INPUT", id: "tax" } });
    expect(what("none", rupees(1))).toMatchObject({ error: { code: "UNKNOWN_ID" } });
  });

  it("gives the reason for a known gap", () => {
    const gapped = param(
      "rate",
      "ratio",
      [entry(parseRatio("0.1"), { period: Y1 })],
      [{ period: Y2, reason: say("Ordinance not read") }],
    );
    const outcome = evaluate(compile("gap", [taxOn({ pay, bonus, rate: gapped })]), {
      targets: ["tax"],
      period: Y2,
      inputs: given({ pay: rupees(1) }),
    });
    expect(outcome).toMatchObject({ ok: false, error: { reason: { en: "Ordinance not read" } } });
  });

  it("checks codes, and lists inputs that had no effect", () => {
    const place = input("place", "code", label, {
      choices: ["city", "village"].map((code) => ({ code, label })),
    });
    const extra = input("extra", "bool", label, {
      ifOmitted: { value: false, note: say("Taken as no") },
    });
    const node = variable("result", "code", label, [
      formula("code", {
        period: BOTH,
        law: "s.2",
        deps: { place, extra },
        run: (get, op) =>
          get.place() === "city" ? "yes" : op.unsupported(say("Villages are not covered")),
      }),
    ]);
    const run = (inputs: Record<string, Value>) =>
      evaluate(compile("t", [node]), { targets: ["result"], period: Y1, inputs: given(inputs) });
    expect(run({ place: "city", extra: true })).toMatchObject({ ok: true, unread: ["extra"] });
    expect(run({ place: "moon" })).toMatchObject({ error: { code: "INVALID_INPUT" } });
    expect(run({ place: "village" })).toMatchObject({ error: { code: "UNSUPPORTED_CASE" } });
  });

  it("lets programming mistakes through", () => {
    const broken = variable("broken", "money", label, [
      formula("money", {
        period: BOTH,
        law: "s.3",
        deps: {},
        run: () => {
          throw new Error("bug");
        },
      }),
    ]);
    const request = { targets: ["broken"], period: Y1, inputs: given({}) };
    expect(() => evaluate(compile("t", [broken]), request)).toThrow("bug");
  });

  it("does every operation exactly", () => {
    const all = variable("all", "money", label, [
      formula("money", {
        period: BOTH,
        law: "s.4",
        deps: { pay },
        run: (get, op) => {
          const third = op.times(say("third"), get.pay(), parseRatio("1/3"));
          const scale = [
            { upTo: rupees(10), rate: parseRatio("0") },
            { upTo: null, rate: parseRatio("0.5") },
          ];
          const taxed = op.bands(say("bands"), get.pay(), scale);
          const most = op.max(say("max"), third, taxed);
          const none = op.subtractToZero(say("floor"), third, get.pay());
          return op.round(say("round"), op.sum(say("sum"), most, none), "rupee", "floor");
        },
      }),
    ]);
    const outcome = evaluate(compile("t", [all]), {
      targets: ["all"],
      period: Y1,
      inputs: given({ pay: parseMoney("100.01") }),
    });
    if (!outcome.ok) throw new Error(outcome.error.code);
    expect(formatMoney(outcome.values.get("all") as Money)).toBe("45.00");
  });
});

describe("compile", () => {
  const variableOver = (id: string, deps: Record<string, AnyNode>) =>
    variable(id, "money", label, [
      formula("money", { period: BOTH, law: "s.1", deps, run: () => rupees(0) }),
    ]);

  it("refuses a cycle", () => {
    const deps: Record<string, AnyNode> = {};
    const first = variableOver("first", deps);
    deps.second = variableOver("second", { first });
    expect(() => compile("t", [first])).toThrow("Cycle: first -> second -> first");
  });

  it("refuses two nodes with one id", () => {
    const twin = input("pay", "money", label);
    expect(() => compile("t", [variableOver("v", { pay, twin })])).toThrow("share the id pay");
  });

  it.each<[string, Param]>([
    ["in force", param("p", "bool", [entry(true), entry(false, { period: Y2 })])],
    ["in force", param("p", "bool", [entry(true)], [{ period: Y2, reason: say("gap") }])],
    ["needs a citation", param("p", "bool", [entry(true, { citations: [] })])],
    ["alternatives", param("p", "bool", [entry(true, { status: "disputed" })])],
    ["open-ended", param("p", "bands", [entry([{ upTo: rupees(1), rate: parseRatio("0") }])])],
    [
      "must rise",
      param("p", "bands", [
        entry([
          { upTo: rupees(5), rate: parseRatio("0") },
          { upTo: rupees(5), rate: parseRatio("0") },
          { upTo: null, rate: parseRatio("0") },
        ]),
      ]),
    ],
  ])("refuses a bad parameter: %s", (message, node) => {
    expect(() => compile("t", [node])).toThrow(message);
  });

  it("lists the inputs a question may need", () => {
    expect(inputsFor(rules, ["tax", "unknown"], Y1).map(({ id }) => id)).toEqual(["pay", "bonus"]);
    expect(inputsFor(rules, ["tax"], period("2030-01-01", "2030-01-02"))).toEqual([]);
  });
});
