// SPDX-License-Identifier: Apache-2.0
import {
  type Encoded,
  type Evaluation,
  type EvaluationRequest,
  encodeAny,
  evaluate,
  formatMoney,
  type Kind,
  type Label,
  type Period,
  type Status,
  sensitivities,
} from "@niyamkit/engine";
import type { Problem } from "./problem.js";
import { type Program, shortName } from "./programs.js";
import {
  type AnyProgramId,
  encodeResults,
  labelOf,
  type Results,
  readQuestion,
  toProblem,
} from "./question.js";
import { rules } from "./rules.js";
import type { When } from "./when.js";

/**
 * A result as plain JSON. Amounts are rupees as text. The calculation is exact; an amount is
 * rounded to the nearest paisa only to be shown, so parts can differ from their total by a paisa.
 */
export interface Report {
  readonly program: string;
  readonly rulesVersion: string;
  readonly period: Period;
  /** How far the least certain value behind the result can be trusted. */
  readonly status: Status;
  /** Whether a person has compared every value behind the result with its source. */
  readonly checked: boolean;
  readonly results: Results;
  readonly values: readonly ReportedValue[];
  /** What changes if a disputed or unclear point goes the other way. Empty when nothing would. */
  readonly otherReadings: readonly OtherReading[];
  readonly assumed: readonly { readonly input: string; readonly note: Label }[];
  readonly unread: readonly string[];
  readonly steps: readonly {
    readonly of: Label;
    readonly label: Label;
    readonly amount: string;
  }[];
  readonly laws: readonly { readonly of: Label; readonly law: string }[];
}

export interface ReportedValue {
  readonly id: string;
  readonly kind: Kind;
  readonly label: Label;
  readonly value: Encoded;
  readonly status: Status;
  readonly note?: Label;
  /** The person who compared the value with its source, if anyone has. */
  readonly checkedBy: string | null;
  readonly citations: readonly {
    readonly title: string;
    readonly publisher: string;
    readonly url: string;
    readonly locator: string;
    /** `eye`: read from the page itself. `machine`: from extracted text, which can be wrong. */
    readonly method: "eye" | "machine";
  }[];
}

export interface OtherReading {
  readonly param: string;
  readonly why: Label;
  /** The results that would change, by short name. */
  readonly results: Results;
}

export type Answer =
  | { readonly ok: true; readonly report: Report }
  | { readonly ok: false; readonly problem: Problem };

const reportValue = ({ param, entry }: Evaluation["used"][number]): ReportedValue => ({
  id: param.id,
  kind: param.kind,
  label: param.label,
  value: encodeAny(param.kind, entry.value),
  status: entry.status,
  ...(entry.note && { note: entry.note }),
  checkedBy: entry.checked?.by ?? null,
  citations: entry.citations.map(({ source, locator, method }) => ({
    title: source.title,
    publisher: source.publisher,
    url: source.url,
    locator,
    method,
  })),
});

const otherReadings = (
  program: Program,
  request: EvaluationRequest,
  result: Evaluation,
): OtherReading[] => {
  const usual = encodeResults(program, result);
  return sensitivities(rules, request, result).flatMap(({ param, why, outcome }) => {
    // No reading so far makes a case unsupported. If one ever does, it has no result to show.
    if (!outcome.ok) return [];
    const changed = Object.entries(encodeResults(program, outcome)).filter(
      ([name, value]) => value !== usual[name],
    );
    return changed.length > 0 ? [{ param, why, results: Object.fromEntries(changed) }] : [];
  });
};

const noteFor = (id: string): Label => {
  const node = rules.nodes.get(id);
  return (node?.node === "input" && node.ifOmitted?.note) || labelOf(id);
};

const report = (program: Program, request: EvaluationRequest, result: Evaluation): Report => ({
  program: program.id,
  rulesVersion: rules.version,
  period: request.period,
  status: result.status,
  checked: result.used.every(({ entry }) => entry.checked !== undefined),
  results: encodeResults(program, result),
  values: result.used.map(reportValue),
  otherReadings: otherReadings(program, request, result),
  assumed: result.omitted.map((id) => ({ input: shortName(id), note: noteFor(id) })),
  unread: result.unread.map(shortName),
  steps: result.trace.map(({ variable, label, result: amount }) => ({
    of: labelOf(variable),
    label,
    amount: formatMoney(amount),
  })),
  laws: result.laws.map(({ variable, law }) => ({ of: variable.label, law })),
});

/**
 * Answers one question.
 *
 * @param programId What to calculate, such as `"income-tax"`. `programs` lists them.
 * @param when A fiscal year, a day, or a first and a last day, as the program needs.
 * @param inputs By short name, such as `{ filing: "single", employment_income: "1200000" }`.
 */
export const calculate = (
  programId: AnyProgramId,
  when: When,
  inputs: Readonly<Record<string, unknown>>,
): Answer => {
  const question = readQuestion(programId, when, inputs);
  if (!question.ok) return question;
  const { program, request } = question;
  const result = evaluate(rules, request);
  return result.ok
    ? { ok: true, report: report(program, request, result) }
    : { ok: false, problem: toProblem(result.error) };
};
