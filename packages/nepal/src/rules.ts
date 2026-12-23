// SPDX-License-Identifier: Apache-2.0
import { compile, nodesFor, overlaps, type Period, type Ruleset } from "@niyamkit/engine";
import { fiscalYear, fiscalYears } from "./fiscal-year.js";
import { type Program, programs } from "./programs.js";
import { RULES_VERSION } from "./version.js";

export const rules: Ruleset = compile(
  RULES_VERSION,
  programs.flatMap((program): Program["outputs"][number][] => [...program.outputs]),
);

/** Whether every value behind these results has been reviewed for that year. */
export const isReviewed = (ruleset: Ruleset, results: readonly string[], year: Period): boolean =>
  nodesFor(ruleset, results, year).every(
    (node) => node.node !== "param" || !node.gaps?.some(({ period }) => overlaps(period, year)),
  );

/**
 * The fiscal years for which a program can be calculated. A new year appears here once somebody
 * has reviewed every value that the program uses.
 */
export const yearsOf = ({ since, outputs }: Program): readonly string[] => {
  const results = outputs.map(({ id }) => id);
  return fiscalYears.slice(fiscalYears.indexOf(since)).filter((name) => {
    const year = fiscalYear(name);
    return year !== undefined && isReviewed(rules, results, year);
  });
};
