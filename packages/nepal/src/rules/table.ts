// SPDX-License-Identifier: Apache-2.0
import type { Choice } from "@niyamkit/engine";

/** One value for each answer of a question, such as a rate for each kind of payment. */
export const pickBy = <const C extends Choice, V>(
  choices: readonly C[],
  make: (code: C["code"]) => V,
): Readonly<Record<C["code"], V>> =>
  Object.fromEntries(choices.map(({ code }) => [code, make(code)])) as Record<C["code"], V>;
