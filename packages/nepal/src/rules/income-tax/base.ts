// SPDX-License-Identifier: Apache-2.0
import type { Band, Money, Ratio } from "@niyamkit/engine";
import data from "../../data/income-tax.json" with { type: "json" };
import { since } from "../../fiscal-year.js";
import { paramsFrom } from "../../load.js";

/** Yearly income tax of a resident person whose income is a salary, a pension or both. */
const PREFIX = "np.income_tax";
export const param = paramsFrom(data, PREFIX);
export const inputId = (name: string): string => `${PREFIX}.input.${name}`;
export const variableId = (name: string): string => `${PREFIX}.${name}`;
export const EVERY_YEAR = since("2080/81");

interface FirstBand {
  readonly limit: Money;
  readonly rate: Ratio;
  readonly higher: readonly Band[];
}

/** Splits off the first band, which has rules of its own. */
export const firstBandOf = (scale: readonly Band[]): FirstBand => {
  const [first, ...higher] = scale;
  if (!first?.upTo) throw new Error("The tax scale needs a first band with a limit");
  return { limit: first.upTo, rate: first.rate, higher };
};
