// SPDX-License-Identifier: Apache-2.0
import {
  decode,
  type Encoded,
  type EngineError,
  type Evaluation,
  type EvaluationRequest,
  encodeAny,
  type Label,
  type Value,
} from "@niyamkit/engine";
import { EXPECTED, type Problem } from "./problem.js";
import { findProgram, type Program, type ProgramId, shortName } from "./programs.js";
import { rules } from "./rules.js";
import { resolvePeriod, type When } from "./when.js";

/** A known program, or any other text, which gets an answer that says so. */
export type AnyProgramId = ProgramId | (string & Record<never, never>);
/** Results by short name. */
export type Results = Readonly<Record<string, Encoded>>;

export const labelOf = (id: string): Label => rules.nodes.get(id)?.label ?? { en: id, ne: id };

export const toProblem = (error: EngineError): Problem => {
  switch (error.code) {
    case "UNKNOWN_ID":
      return { code: "UNKNOWN_INPUT", inputs: error.ids.map(shortName) };
    case "MISSING_INPUT":
      return {
        code: error.code,
        inputs: error.ids.map(shortName),
        labels: error.ids.map(labelOf),
      };
    case "INVALID_INPUT":
      return {
        code: error.code,
        inputs: [shortName(error.id)],
        labels: [labelOf(error.id)],
        reason: error.reason,
      };
    case "UNSUPPORTED_CASE":
      return { code: error.code, reason: error.reason };
    default: {
      const { id, ...rest } = error;
      return { ...rest, rule: labelOf(id) };
    }
  }
};

const decodeInputs = (
  program: Program,
  raw: Readonly<Record<string, unknown>>,
): { inputs: Map<string, Value> } | { problem: Problem } => {
  const byName = new Map(program.inputs.map((node) => [shortName(node.id), node]));
  const names = Object.keys(raw);
  const unknown = names.filter((name) => !byName.has(name));
  if (unknown.length > 0) {
    return { problem: { code: "UNKNOWN_INPUT", inputs: unknown.map((name) => name.slice(0, 64)) } };
  }
  const inputs = new Map<string, Value>();
  for (const [name, node] of byName) {
    if (!Object.hasOwn(raw, name)) continue;
    try {
      inputs.set(node.id, decode(node.kind, raw[name]));
    } catch {
      const reason = EXPECTED[node.kind];
      return {
        problem: { code: "INVALID_INPUT", inputs: [name], labels: [node.label], reason },
      };
    }
  }
  return { inputs };
};

export const encodeResults = (program: Program, { values }: Evaluation): Results =>
  Object.fromEntries(
    program.outputs.map(({ id, kind }) => [
      shortName(id),
      encodeAny(kind, values.get(id) as Value),
    ]),
  );

/** Turns a question in plain values into one for the engine, or says what is wrong with it. */
export const readQuestion = (
  programId: AnyProgramId,
  when: When,
  inputs: Readonly<Record<string, unknown>>,
):
  | { readonly ok: true; readonly program: Program; readonly request: EvaluationRequest }
  | { readonly ok: false; readonly problem: Problem } => {
  const program = findProgram(programId);
  if (!program) return { ok: false, problem: { code: "UNKNOWN_PROGRAM" } };
  const time = resolvePeriod(when, program.per);
  if (!time.ok) return time;
  const decoded = decodeInputs(program, inputs);
  if ("problem" in decoded) return { ok: false, problem: decoded.problem };
  const targets = program.outputs.map(({ id }) => id);
  return { ok: true, program, request: { targets, period: time.period, inputs: decoded.inputs } };
};
