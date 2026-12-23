// SPDX-License-Identifier: Apache-2.0
import { type Period, period } from "@niyamkit/engine";
import rawYears from "./data/fiscal-years.json" with { type: "json" };

/**
 * Nepal's fiscal year runs from 1 Shrawan to the end of Asar. The lengths of the months differ
 * from year to year, so the dates are listed in a file and never computed. The end of the newest
 * year stays provisional until the official calendar for the next year is out.
 */
const YEARS: ReadonlyMap<string, Period> = new Map(
  Object.entries(rawYears).map(([name, { start, end }]) => [name, period(start, end)]),
);

/** Names of the covered years, such as `2083/84`, oldest first. */
export const fiscalYears: readonly string[] = [...YEARS.keys()];

/** The Gregorian dates of a fiscal year, or nothing when the year is not covered. */
export const fiscalYear = (name: string): Period | undefined => YEARS.get(name);

const known = (name: string): Period => {
  const year = YEARS.get(name);
  if (!year) throw new RangeError(`Fiscal year ${name} is not covered`);
  return year;
};

/** From the start of one year to the end of another, or of the same one. */
export const yearsFrom = (first: string, last = first): Period =>
  period(known(first).start, known(last).end);

/**
 * From the start of a year to the end of the newest one. Formulas use this. A new year needs no
 * change to them, because without reviewed values for that year they give no result.
 */
export const since = (first: string): Period => yearsFrom(first, fiscalYears.at(-1) ?? first);
