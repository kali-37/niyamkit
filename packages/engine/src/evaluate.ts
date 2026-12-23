// SPDX-License-Identifier: Apache-2.0
import { flawIn, inputsFor, type Ruleset } from "./compile.js";
import { type EngineError, EvaluationStop } from "./errors.js";
import {
  type AnyNode,
  type Deps,
  type Entry,
  type Gap,
  type Get,
  type Kind,
  type Label,
  type Param,
  STATUSES,
  type Status,
  type Value,
  type Variable,
} from "./model.js";
import { type TraceStep, tracedOps } from "./ops.js";
import { covers, overlaps, type Period } from "./period.js";

export interface EvaluationRequest {
  readonly targets: readonly string[];
  readonly period: Period;
  readonly inputs: ReadonlyMap<string, Value>;
  /** Replaces parameter values, to ask "what if the other reading is right, or the law changes?". */
  readonly overrides?: ReadonlyMap<string, Value>;
}

/** A parameter value that the result really rests on. */
export interface UsedParam {
  readonly param: Param;
  readonly entry: Entry;
}

export interface Evaluation {
  readonly ok: true;
  readonly values: ReadonlyMap<string, Value>;
  /** The least trusted status among the parameters that were read. */
  readonly status: Status;
  readonly used: readonly UsedParam[];
  /** The provisions behind the formulas that ran. */
  readonly laws: readonly { readonly variable: Variable; readonly law: string }[];
  /** Inputs that fell back to their declared default. */
  readonly omitted: readonly string[];
  /** Inputs that were given but had no effect, because no rule in this case reads them. */
  readonly unread: readonly string[];
  readonly trace: readonly TraceStep[];
}

export type Outcome = Evaluation | { readonly ok: false; readonly error: EngineError };

const stop = (error: EngineError): never => {
  throw new EvaluationStop(error);
};

const NOT_ADDED: Label = {
  en: "No rule for this period has been added yet",
  ne: "यस अवधिको नियम अहिलेसम्म थपिएको छैन",
};

/** Whether the versions follow each other through the whole period without a hole. */
const coverTogether = (versions: readonly { readonly period: Period }[], when: Period): boolean => {
  let day = when.start;
  for (const { period } of versions.toSorted((a, b) =>
    a.period.start < b.period.start ? -1 : 1,
  )) {
    if (period.start <= day) day = period.end;
  }
  return day >= when.end;
};

/** Finds the one version that covers the whole period, or explains why there is none. */
const versionFor = <V extends { readonly period: Period }>(
  id: string,
  versions: readonly V[],
  gaps: readonly Gap[],
  when: Period,
): V => {
  const inForce = versions.filter((version) => overlaps(version.period, when));
  const [only, another] = inForce;
  if (only && !another && covers(only.period, when)) return only;
  if (coverTogether(inForce, when)) {
    return stop({ code: "LAW_CHANGES_WITHIN_PERIOD", id, period: when });
  }
  const reason = gaps.find((gap) => overlaps(gap.period, when))?.reason ?? NOT_ADDED;
  return stop({ code: "NO_LAW_FOR_PERIOD", id, period: when, reason });
};

const worstOf = (used: Iterable<UsedParam>): Status => {
  let worst = 0;
  for (const { entry } of used) worst = Math.max(worst, STATUSES.indexOf(entry.status));
  return STATUSES[worst] ?? "disputed";
};

const INPUT_PROBLEMS = {
  notInput: { en: "This is not an input", ne: "यो भर्ने विवरण होइन" },
  notParam: { en: "Only a value of the law can be replaced", ne: "कानुनको दर वा रकम मात्र फेर्न मिल्छ" },
  wrongKind: { en: "This is the wrong kind of value", ne: "विवरणको प्रकार मिलेन" },
  negative: { en: "A share cannot be negative", ne: "हिस्सा ऋणात्मक हुन सक्दैन" },
  badScale: {
    en: "The bands must rise, only the last may be open, and each rate lies between 0 and 1",
    ne: "स्ल्याब बढ्दै जानुपर्छ, अन्तिम मात्र खुला हुनसक्छ, र दर ० देखि १ बीच हुनुपर्छ",
  },
  notChoice: { en: "Choose one of the listed answers", ne: "दिइएका उत्तरमध्ये एउटा रोज्नुहोस्" },
} as const satisfies Record<string, Label>;

const isOfKind: { readonly [K in Kind]: (value: Value) => boolean } = {
  money: (value) => typeof value === "object" && "paisa" in value,
  ratio: (value) => typeof value === "object" && "num" in value,
  int: (value) => typeof value === "bigint",
  bool: (value) => typeof value === "boolean",
  code: (value) => typeof value === "string",
  bands: Array.isArray,
};

const problemWith = (node: AnyNode | undefined, value: Value): Label | undefined => {
  if (node?.node !== "input") return INPUT_PROBLEMS.notInput;
  if (!isOfKind[node.kind](value)) return INPUT_PROBLEMS.wrongKind;
  const isChoice = node.choices?.some(({ code }) => code === value) ?? true;
  return isChoice ? undefined : INPUT_PROBLEMS.notChoice;
};

const problemWithOverride = (node: AnyNode | undefined, value: Value): Label | undefined => {
  if (node?.node !== "param") return INPUT_PROBLEMS.notParam;
  if (!isOfKind[node.kind](value)) return INPUT_PROBLEMS.wrongKind;
  if (typeof value === "object" && "num" in value && value.num < 0n) return INPUT_PROBLEMS.negative;
  return Array.isArray(value) && flawIn(value) ? INPUT_PROBLEMS.badScale : undefined;
};

const checkRequest = (rules: Ruleset, request: EvaluationRequest): void => {
  const { targets, inputs, overrides, period } = request;
  const named = [...targets, ...inputs.keys(), ...(overrides?.keys() ?? [])];
  const unknown = named.filter((id) => !rules.nodes.has(id));
  if (unknown.length > 0) stop({ code: "UNKNOWN_ID", ids: unknown });
  const missing = inputsFor(rules, targets, period).filter(
    ({ id, ifOmitted }) => !inputs.has(id) && !ifOmitted,
  );
  if (missing.length > 0) stop({ code: "MISSING_INPUT", ids: missing.map(({ id }) => id) });
  for (const [id, value] of inputs) {
    const reason = problemWith(rules.nodes.get(id), value);
    if (reason) stop({ code: "INVALID_INPUT", id, reason });
  }
  for (const [id, value] of overrides ?? []) {
    const reason = problemWithOverride(rules.nodes.get(id), value);
    if (reason) stop({ code: "INVALID_INPUT", id, reason });
  }
};

const run = (rules: Ruleset, request: EvaluationRequest): Evaluation => {
  checkRequest(rules, request);
  const memo = new Map<string, Value>();
  const used = new Map<string, UsedParam>();
  const omitted = new Set<string>();
  const trace: TraceStep[] = [];
  const laws: { variable: Variable; law: string }[] = [];

  const readParam = (param: Param): Value => {
    const entry = versionFor(param.id, param.entries, param.gaps ?? [], request.period);
    used.set(param.id, { param, entry });
    return request.overrides?.get(param.id) ?? entry.value;
  };
  const computeVariable = (node: Variable): Value => {
    const version = versionFor(node.id, node.versions, [], request.period);
    laws.push({ variable: node, law: version.law });
    const getters = Object.fromEntries(
      Object.entries(version.deps).map(([name, dep]) => [name, () => read(dep)]),
    );
    return version.run(getters as Get<Deps>, tracedOps(node.id, trace));
  };
  const compute = (node: AnyNode): Value => {
    if (node.node === "param") return readParam(node);
    if (node.node === "variable") return computeVariable(node);
    const given = request.inputs.get(node.id);
    if (given !== undefined) return given;
    omitted.add(node.id);
    // checkRequest has already rejected missing inputs that have no default.
    return (node.ifOmitted as { value: Value }).value;
  };
  const read = (node: AnyNode): Value => {
    const known = memo.get(node.id);
    if (known !== undefined) return known;
    const value = compute(node);
    memo.set(node.id, value);
    return value;
  };

  const values = new Map(
    request.targets.map((id) => [id, read(rules.nodes.get(id) as AnyNode)] as const),
  );
  return {
    ok: true,
    values,
    status: worstOf(used.values()),
    used: [...used.values()],
    omitted: [...omitted],
    unread: [...request.inputs.keys()].filter((id) => !memo.has(id)),
    laws,
    trace,
  };
};

/** Computes the targets for a period. Pure: the same rules and request give the same outcome. */
export const evaluate = (rules: Ruleset, request: EvaluationRequest): Outcome => {
  try {
    return run(rules, request);
  } catch (error) {
    if (error instanceof EvaluationStop) return { ok: false, error: error.detail };
    throw error;
  }
};

export interface Sensitivity {
  readonly param: string;
  readonly why: Label;
  readonly outcome: Outcome;
}

/** Repeats a calculation once for each alternative reading of the values it rested on. */
export const sensitivities = (
  rules: Ruleset,
  request: EvaluationRequest,
  result: Evaluation,
): readonly Sensitivity[] =>
  result.used.flatMap(({ param, entry }) =>
    (entry.alternatives ?? []).map(({ value, why }) => ({
      param: param.id,
      why,
      outcome: evaluate(rules, {
        ...request,
        overrides: new Map([...(request.overrides ?? []), [param.id, value]]),
      }),
    })),
  );
