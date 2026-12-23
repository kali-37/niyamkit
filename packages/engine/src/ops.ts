// SPDX-License-Identifier: Apache-2.0
import { EvaluationStop } from "./errors.js";
import type { Band, Label, Ops } from "./model.js";
import { compareMoney, type Money, money, NO_MONEY, roundMoney } from "./money.js";
import { add, compare, multiply, subtract } from "./ratio.js";

export interface TraceStep {
  /** The variable whose formula took this step. */
  readonly variable: string;
  readonly op: Exclude<keyof Ops, "unsupported">;
  readonly label: Label;
  readonly result: Money;
}

const plus = (a: Money, b: Money): Money => money(add(a.paisa, b.paisa));
const minusToZero = (a: Money, b: Money): Money =>
  compareMoney(a, b) <= 0 ? NO_MONEY : money(subtract(a.paisa, b.paisa));
const lesser = (a: Money, b: Money): Money => (compareMoney(a, b) <= 0 ? a : b);
const greater = (a: Money, b: Money): Money => (compareMoney(a, b) >= 0 ? a : b);

const progressive = (base: Money, scale: readonly Band[]): Money => {
  let tax = NO_MONEY;
  let from = NO_MONEY;
  for (const { upTo, rate } of scale) {
    const top = upTo === null ? base : lesser(base, upTo);
    if (compare(top.paisa, from.paisa) <= 0) break;
    tax = plus(tax, money(multiply(subtract(top.paisa, from.paisa), rate)));
    from = top;
  }
  return tax;
};

/** Arithmetic for one variable's formula, recording each step in `trace`. */
export const tracedOps = (variable: string, trace: TraceStep[]): Ops => {
  const record = (op: TraceStep["op"], label: Label, result: Money): Money => {
    trace.push({ variable, op, label, result });
    return result;
  };
  return {
    sum: (label, ...amounts) => record("sum", label, amounts.reduce(plus, NO_MONEY)),
    subtractToZero: (label, a, b) => record("subtractToZero", label, minusToZero(a, b)),
    min: (label, first, ...rest) => record("min", label, rest.reduce(lesser, first)),
    max: (label, first, ...rest) => record("max", label, rest.reduce(greater, first)),
    times: (label, amount, factor) => record("times", label, money(multiply(amount.paisa, factor))),
    bands: (label, base, scale) => record("bands", label, progressive(base, scale)),
    round: (label, amount, to, mode) => record("round", label, roundMoney(amount, to, mode)),
    unsupported: (reason) => {
      throw new EvaluationStop({ code: "UNSUPPORTED_CASE", id: variable, reason });
    },
  };
};
