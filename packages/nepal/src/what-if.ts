// SPDX-License-Identifier: Apache-2.0
import {
  decode,
  type Encoded,
  encodeAny,
  evaluate,
  type Label,
  type Period,
  type Status,
  type Value,
} from "@niyamkit/engine";
import { EXPECTED, type Problem } from "./problem.js";
import {
  type AnyProgramId,
  encodeResults,
  type Results,
  readQuestion,
  toProblem,
} from "./question.js";
import { rules } from "./rules.js";
import type { When } from "./when.js";

/** The same case under the law and under a law that does not exist. */
export interface Comparison {
  readonly program: string;
  readonly period: Period;
  readonly changes: readonly {
    readonly id: string;
    readonly label: Label;
    readonly law: Encoded;
    readonly proposal: Encoded;
  }[];
  /** Changes that this case never came across, so they cannot have made a difference. */
  readonly unread: readonly string[];
  /** How far the least certain value behind the results under the law can be trusted. */
  readonly status: Status;
  /** The results under the law, as `calculate` gives them. */
  readonly law: Results;
  /** The results if the changes were law. */
  readonly proposal: Results;
}

/** Values that divide a sum. */
const DIVISORS: ReadonlySet<string> = new Set([
  "np.labour_pay.param.paid_days",
  "np.labour_pay.param.hours_a_day",
]);
const NOT_ZERO: Label = { en: "This number cannot be zero", ne: "यो सङ्ख्या शून्य हुन सक्दैन" };

type Overrides = { overrides: Map<string, Value> } | { problem: Problem };

const readChanges = (changes: Readonly<Record<string, unknown>>): Overrides => {
  const overrides = new Map<string, Value>();
  for (const [id, raw] of Object.entries(changes)) {
    const node = rules.nodes.get(id);
    if (node?.node !== "param") {
      return { problem: { code: "UNKNOWN_PARAMETER", parameters: [id.slice(0, 100)] } };
    }
    try {
      const value = decode(node.kind, raw);
      if (value === 0n && DIVISORS.has(id)) {
        return {
          problem: { code: "INVALID_INPUT", inputs: [id], labels: [node.label], reason: NOT_ZERO },
        };
      }
      overrides.set(id, value);
    } catch {
      const reason = EXPECTED[node.kind];
      return { problem: { code: "INVALID_INPUT", inputs: [id], labels: [node.label], reason } };
    }
  }
  return { overrides };
};

/**
 * Compares the law with a proposal: "what would this person pay if the first band ended at 12
 * lakh?". `changes` holds new values by the full id of a parameter, in the same form as a data
 * file. The answer is kept apart from a `Report`, so that a figure from a proposal can never pass
 * for one from the law.
 */
export const whatIf = (
  programId: AnyProgramId,
  when: When,
  inputs: Readonly<Record<string, unknown>>,
  changes: Readonly<Record<string, unknown>>,
):
  | { readonly ok: true; readonly comparison: Comparison }
  | { readonly ok: false; readonly problem: Problem } => {
  const question = readQuestion(programId, when, inputs);
  if (!question.ok) return question;
  const { program, request } = question;
  const read = readChanges(changes);
  if ("problem" in read) return { ok: false, problem: read.problem };
  const { overrides } = read;
  const law = evaluate(rules, request);
  if (!law.ok) return { ok: false, problem: toProblem(law.error) };
  const proposal = evaluate(rules, { ...request, overrides });
  if (!proposal.ok) {
    const { error } = proposal;
    const problem = toProblem(error);
    // A flaw in a change is named by the full id that the caller used, and not by a short name.
    return problem.code === "INVALID_INPUT" && "id" in error
      ? { ok: false, problem: { ...problem, inputs: [error.id] } }
      : { ok: false, problem };
  }
  const used = proposal.used.filter(({ param }) => overrides.has(param.id));
  const usedIds = new Set(used.map(({ param }) => param.id));
  return {
    ok: true,
    comparison: {
      program: program.id,
      period: request.period,
      changes: used.map(({ param: { id, kind, label }, entry }) => ({
        id,
        label,
        law: encodeAny(kind, entry.value),
        proposal: encodeAny(kind, overrides.get(id) as Value),
      })),
      unread: [...overrides.keys()].filter((id) => !usedIds.has(id)),
      status: law.status,
      law: encodeResults(program, law),
      proposal: encodeResults(program, proposal),
    },
  };
};
