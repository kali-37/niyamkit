import { readdirSync, readFileSync } from "node:fs";
import {
  decode,
  type Encoded,
  encodeAny,
  evaluate,
  type Kind,
  multiply,
  nodesFor,
  overlaps,
  type Period,
  parseRatio,
  ratio,
  type Value,
} from "@niyamkit/engine";
import {
  calculate,
  fiscalYear,
  type ProgramId,
  programs,
  rules,
  type When,
  yearsOf,
} from "@niyamkit/nepal";
import { describe, expect, it } from "vitest";
import { encodeResults, readQuestion } from "../src/question.js";

/** The files in /cases are plain JSON, so that any other implementation can check itself too. */
type Case = When & {
  readonly name: string;
  readonly program: ProgramId;
  readonly inputs: Readonly<Record<string, unknown>>;
  readonly expect?: Readonly<Record<string, string>>;
  /** Instead of `expect`: the code of the reason why there is no result. */
  readonly refused?: string;
};

const folder = new URL("../../../cases/", import.meta.url);
const files = readdirSync(folder)
  .filter((name) => name.endsWith(".json"))
  .map((name) => {
    const { cases } = JSON.parse(readFileSync(new URL(name, folder), "utf8")) as { cases: Case[] };
    return { name, cases };
  });

describe.each(files)("$name", ({ cases }) => {
  it.each(cases.map((example) => [example.name, example] as const))("%s", (_, example) => {
    const answer = calculate(example.program, example, example.inputs);
    expect(answer).toMatchObject(
      example.refused === undefined
        ? { ok: true, report: { results: example.expect } }
        : { ok: false, problem: { code: example.refused } },
    );
  });
});

type Slip = readonly [what: string, value: Encoded];
const times = (value: string, num: bigint, den: bigint): string => {
  const [top = "0", bottom = "1"] = value.split("/");
  const { num: n, den: d } = multiply(parseRatio(top), ratio(num, BigInt(bottom) * den));
  return (Number(n) / Number(d)).toFixed(6).replace(/0{1,4}$/, "");
};
const near = (value: string): Slip[] =>
  Number(value) === 0
    ? [["up", "0.5"]]
    : [
        ["down", times(value, 95n, 100n)],
        ["up", times(value, 105n, 100n)],
      ];

/** Wrong values close to the right one, as a slip of the pen would leave them. */
const slipsOf = (kind: Kind, value: Encoded): Slip[] => {
  if (typeof value === "boolean") return [["the other way", !value]];
  if (kind === "int") {
    return [
      ["down", `${Number(value) - 1}`],
      ["up", `${Number(value) + 1}`],
    ];
  }
  if (typeof value === "string") return near(value);
  return value.flatMap((band, at) => {
    const parts = band.upTo === null ? (["rate"] as const) : (["upTo", "rate"] as const);
    return parts.flatMap((part) =>
      near(band[part] ?? "").map(([way, wrong]): Slip => {
        const scale = value.map((other, index) =>
          index === at ? { ...other, [part]: wrong } : other,
        );
        return [`${part} of band ${at + 1} ${way}`, scale];
      }),
    );
  });
};

describe("the examples together", () => {
  const examples = files.flatMap(({ cases }) =>
    cases.map((example) => {
      const question = readQuestion(example.program, example, example.inputs);
      if (!question.ok) throw new Error(example.name);
      const { program, request } = question;
      const usual = evaluate(rules, request);
      const used = usual.ok ? new Set(usual.used.map(({ param }) => param.id)) : undefined;
      const passes = (overrides: ReadonlyMap<string, Value>): boolean => {
        const outcome = evaluate(rules, { ...request, overrides });
        if (example.refused !== undefined || !outcome.ok) {
          return !outcome.ok && outcome.error.code === example.refused;
        }
        const results = encodeResults(program, outcome);
        return Object.entries(example.expect ?? {}).every(([id, value]) => results[id] === value);
      };
      return { program: program.id, day: request.period.start, used, passes };
    }),
  );
  const covered = programs.flatMap((program) =>
    yearsOf(program).map((name) => ({ program, name, year: fiscalYear(name) as Period })),
  );

  it.each(covered.map(({ program, name, year }) => [program.id, name, year] as const))(
    "hold one for %s in %s",
    (id, _, { start, end }) => {
      expect(examples.some(({ program, day }) => program === id && day >= start && day < end)).toBe(
        true,
      );
    },
  );

  const reachable = covered.flatMap(({ program, year }) => {
    const targets = program.outputs.map(({ id }) => id);
    return nodesFor(rules, targets, year).flatMap((node) =>
      node.node === "param"
        ? node.entries
            .filter(({ period }) => overlaps(period, year))
            .map((entry) => ({ node, entry }))
        : [],
    );
  });
  const values = [...new Map(reachable.map((value) => [value.entry, value])).values()];

  it("reach every value of the law", () => {
    const all = [...rules.nodes.values()].flatMap((node) =>
      node.node === "param" ? node.entries.map((entry) => ({ node, entry })) : [],
    );
    const reached = new Set<unknown>(values.map(({ entry }) => entry));
    const idle = all.filter(({ entry }) => !reached.has(entry));
    expect(idle.map(({ node, entry }) => `${node.id} from ${entry.period.start}`)).toEqual([]);
  });

  it.each(
    values.map(
      ({ node, entry }) => [`${node.id} from ${entry.period.start}`, node, entry] as const,
    ),
  )("would notice a slip in %s", (_, { id, kind }, { period, value }) => {
    const { start, end } = period;
    const relevant = examples.filter(
      ({ day, used }) => day >= start && day < end && (used?.has(id) ?? true),
    );
    const unnoticed = slipsOf(kind, encodeAny(kind, value))
      .filter(([, slip]) => {
        const overrides = new Map([[id, decode(kind, slip)]]);
        return relevant.every(({ passes }) => passes(overrides));
      })
      .map(([what]) => what);
    // Not empty? Add an example at the value itself, or just above or below it.
    expect(unnoticed).toEqual([]);
  });
});
