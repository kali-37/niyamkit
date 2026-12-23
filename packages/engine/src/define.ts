// SPDX-License-Identifier: Apache-2.0
import type {
  Deps,
  FormulaVersion,
  Get,
  Input,
  Kind,
  Label,
  Ops,
  Param,
  ValueMap,
  Variable,
} from "./model.js";
import type { Period } from "./period.js";

/** Declares one version of a formula. Reading an undeclared dependency is a compile error. */
export const formula = <K extends Kind, const D extends Deps>(
  kind: K,
  version: {
    readonly period: Period;
    readonly law: string;
    readonly deps: D;
    readonly run: (get: Get<D>, op: Ops) => ValueMap[K];
  },
): FormulaVersion<K> => {
  void kind;
  return version as unknown as FormulaVersion<K>;
};

export const input = <K extends Kind>(
  id: string,
  kind: K,
  label: Label,
  options: Pick<Input<K>, "help" | "choices" | "ifOmitted"> = {},
): Input<K> => ({ node: "input", id, kind, label, ...options });

/** Declares a value of the law. Its entries carry the dates and the sources. */
export const param = <K extends Kind>(
  id: string,
  kind: K,
  label: Label,
  entries: Param<K>["entries"],
  gaps?: Param<K>["gaps"],
): Param<K> => ({ node: "param", id, kind, label, entries, ...(gaps && { gaps }) });

export const variable = <K extends Kind>(
  id: string,
  kind: K,
  label: Label,
  versions: readonly FormulaVersion<K>[],
  choices?: Variable<K>["choices"],
): Variable<K> => ({
  node: "variable",
  id,
  kind,
  label,
  versions,
  ...(choices && { choices }),
});
