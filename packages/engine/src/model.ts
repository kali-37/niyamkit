// SPDX-License-Identifier: Apache-2.0
import type { Money } from "./money.js";
import type { ISODate, Period } from "./period.js";
import type { Ratio, Rounding } from "./ratio.js";

/** One step of a progressive scale. The last band has no upper limit. */
export interface Band {
  readonly upTo: Money | null;
  readonly rate: Ratio;
}

/** Every kind of value a rule can use, and its TypeScript type. */
export interface ValueMap {
  money: Money;
  ratio: Ratio;
  int: bigint;
  bool: boolean;
  code: string;
  bands: readonly Band[];
}
export type Kind = keyof ValueMap;
export type Value = ValueMap[Kind];

export interface Label {
  readonly en: string;
  readonly ne: string;
}

/**
 * How far a value can be trusted, best first.
 * - `official`: read at an official publication.
 * - `secondary`: only accountants, employers or the press were found saying so.
 * - `interpretation`: the law is silent or unclear and this project chose a reading.
 * - `disputed`: sources disagree.
 */
export const STATUSES = ["official", "secondary", "interpretation", "disputed"] as const;
export type Status = (typeof STATUSES)[number];

/** One of the answers that a `code` can have. */
export interface Choice {
  readonly code: string;
  readonly label: Label;
}

/** What kind of instrument sets the value. */
export type Force = "act" | "ordinance" | "rule" | "guidance" | "assumption";

export interface Source {
  readonly id: string;
  readonly title: string;
  readonly publisher: string;
  readonly url: string;
  readonly readOn: ISODate;
  /** The first day on which the law may differ from this source. */
  readonly currentUntil: ISODate;
  /** `eye`: read from the rendered page. `machine`: taken from extracted text. */
  readonly method: "eye" | "machine";
}

export interface Citation {
  readonly source: Source;
  /** Where in the source: section, page or item. */
  readonly locator: string;
  /** How this place was read. */
  readonly method: Source["method"];
}

export interface Alternative<K extends Kind = Kind> {
  readonly value: ValueMap[K];
  readonly why: Label;
}

/** A value of the law for one span of time. The end date is mandatory: law is never assumed to continue. */
export interface Entry<K extends Kind = Kind> {
  readonly period: Period;
  readonly value: ValueMap[K];
  readonly status: Status;
  readonly force: Force;
  readonly citations: readonly Citation[];
  readonly note?: Label;
  /** The person who compared the value with its source. Absent as long as only an AI has read it. */
  readonly checked?: { readonly by: string; readonly on: ISODate };
  readonly alternatives?: readonly Alternative<K>[];
}

/** A span for which the project knowingly has no value, and why. */
export interface Gap {
  readonly period: Period;
  readonly reason: Label;
}

interface NodeBase<K extends Kind> {
  readonly id: string;
  readonly kind: K;
  readonly label: Label;
  /** The possible answers, for kind `code`. */
  readonly choices?: readonly Choice[];
}

export interface Param<K extends Kind = Kind> extends NodeBase<K> {
  readonly node: "param";
  readonly entries: readonly Entry<K>[];
  readonly gaps?: readonly Gap[];
}

export interface Input<K extends Kind = Kind> extends NodeBase<K> {
  readonly node: "input";
  /** One plain sentence that tells the person what to enter. */
  readonly help?: Label;
  /** Used when the caller leaves the input out. The result always says so. */
  readonly ifOmitted?: { readonly value: ValueMap[K]; readonly note: Label };
}

export interface Variable<K extends Kind = Kind> extends NodeBase<K> {
  readonly node: "variable";
  readonly versions: readonly FormulaVersion<K>[];
}

export type AnyNode = Param | Input | Variable;
export type Deps = Readonly<Record<string, AnyNode>>;

/** Lazy, typed readers for the declared dependencies. Only what is read affects the result. */
export type Get<D extends Deps> = {
  readonly [N in keyof D]: () => D[N] extends { readonly kind: infer K extends Kind }
    ? ValueMap[K]
    : never;
};

/** The only way formulas do arithmetic on money, so that every step can be shown. */
export interface Ops {
  sum(label: Label, ...amounts: readonly Money[]): Money;
  /** a - b, never below zero. */
  subtractToZero(label: Label, a: Money, b: Money): Money;
  min(label: Label, first: Money, ...rest: readonly Money[]): Money;
  max(label: Label, first: Money, ...rest: readonly Money[]): Money;
  times(label: Label, amount: Money, factor: Ratio): Money;
  /** Tax on `base` under a progressive scale. */
  bands(label: Label, base: Money, scale: readonly Band[]): Money;
  round(label: Label, amount: Money, to: "paisa" | "rupee", mode: Rounding): Money;
  /** Stops the calculation because the rules here do not cover this situation. */
  unsupported(reason: Label): never;
}

export interface FormulaVersion<K extends Kind = Kind> {
  readonly period: Period;
  readonly deps: Deps;
  /** The provision this formula implements. The result names it. */
  readonly law: string;
  readonly run: (get: Get<Deps>, op: Ops) => ValueMap[K];
}
