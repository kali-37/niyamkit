// SPDX-License-Identifier: Apache-2.0

import { assessableIncome } from "./income.js";
import { retirementDeduction } from "./retirement.js";
import { firstBandTax, higherBandsTax, medicalCredit, tax, womenRebate } from "./tax.js";
import { taxableIncome, totalDeductions } from "./taxable-income.js";

export * as inputs from "./inputs.js";

/** The headline result comes first. */
export const outputs = [
  tax,
  assessableIncome,
  retirementDeduction,
  totalDeductions,
  taxableIncome,
  firstBandTax,
  higherBandsTax,
  womenRebate,
  medicalCredit,
] as const;
