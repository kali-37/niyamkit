// SPDX-License-Identifier: Apache-2.0
import type { AnyNode, Band, Entry, Input, Param, Variable } from "./model.js";
import { compareMoney, NO_MONEY } from "./money.js";
import { overlaps, type Period } from "./period.js";
import { compare, ratio, ZERO } from "./ratio.js";

export interface Ruleset {
  readonly version: string;
  readonly nodes: ReadonlyMap<string, AnyNode>;
}

const assertNoOverlap = (id: string, spans: readonly { readonly period: Period }[]): void => {
  const sorted = spans.toSorted((a, b) => (a.period.start < b.period.start ? -1 : 1));
  for (const [index, current] of sorted.entries()) {
    const next = sorted[index + 1];
    if (next && overlaps(current.period, next.period)) {
      throw new Error(`${id}: two versions are in force on ${next.period.start}`);
    }
  }
};

const ONE = ratio(1n);
const isShare = ({ rate }: Band): boolean => compare(rate, ZERO) >= 0 && compare(rate, ONE) <= 0;

/** What is wrong with a scale, if anything. */
export const flawIn = (scale: readonly Band[]): string | undefined => {
  if (scale.length === 0) return "a scale needs at least one band";
  if (!scale.every(isShare)) return "a rate must lie between 0 and 1";
  let floor = NO_MONEY;
  for (const [index, { upTo }] of scale.entries()) {
    const isLast = index === scale.length - 1;
    if ((upTo === null) !== isLast) return "only the last band is open-ended";
    if (upTo !== null && compareMoney(upTo, floor) <= 0) return "bands must rise";
    floor = upTo ?? floor;
  }
  return undefined;
};

const assertEntry = (id: string, entry: Entry): void => {
  if (entry.citations.length === 0 && entry.force !== "assumption") {
    throw new Error(`${id}: a value of the law needs a citation`);
  }
  if (entry.status === "disputed" && !entry.alternatives?.length) {
    throw new Error(`${id}: a disputed value must list the alternatives`);
  }
  for (const { value } of [entry, ...(entry.alternatives ?? [])]) {
    const flaw = Array.isArray(value) && flawIn(value);
    if (flaw) throw new Error(`${id}: ${flaw}`);
  }
};

const checkParam = (node: Param): void => {
  assertNoOverlap(node.id, [...node.entries, ...(node.gaps ?? [])]);
  for (const entry of node.entries) assertEntry(node.id, entry);
};

const checkVariable = (node: Variable): void => {
  assertNoOverlap(node.id, node.versions);
};

/**
 * Collects every node the targets depend on and checks the rules once, at load time.
 * Throws on duplicate ids, cycles, overlapping dates and uncited values.
 */
export const compile = (version: string, targets: readonly AnyNode[]): Ruleset => {
  const nodes = new Map<string, AnyNode>();
  const path: string[] = [];

  const visitVariable = (node: Variable): void => {
    checkVariable(node);
    path.push(node.id);
    for (const { deps } of node.versions) Object.values(deps).forEach(visit);
    path.pop();
  };
  const visit = (node: AnyNode): void => {
    if (path.includes(node.id)) throw new Error(`Cycle: ${[...path, node.id].join(" -> ")}`);
    const known = nodes.get(node.id);
    if (known === node) return;
    if (known) throw new Error(`Two different nodes share the id ${node.id}`);
    if (node.node === "param") checkParam(node);
    if (node.node === "variable") visitVariable(node);
    nodes.set(node.id, node);
  };

  targets.forEach(visit);
  return { version, nodes };
};

/** Every node that the targets may read in the period, in the order the formulas declare them. */
export const nodesFor = (
  rules: Ruleset,
  targets: readonly string[],
  when: Period,
): readonly AnyNode[] => {
  const found = new Set<AnyNode>();
  const visit = (node: AnyNode): void => {
    if (found.has(node)) return;
    found.add(node);
    if (node.node !== "variable") return;
    for (const version of node.versions) {
      if (overlaps(version.period, when)) Object.values(version.deps).forEach(visit);
    }
  };
  for (const id of targets) {
    const node = rules.nodes.get(id);
    if (node) visit(node);
  }
  return [...found];
};

/** Inputs that the targets may need in the period. */
export const inputsFor = (
  rules: Ruleset,
  targets: readonly string[],
  when: Period,
): readonly Input[] =>
  nodesFor(rules, targets, when).filter((node): node is Input => node.node === "input");
