// SPDX-License-Identifier: Apache-2.0
import { formula, variable } from "@niyamkit/engine";
import { say } from "../../say.js";
import { EVERY_YEAR, variableId } from "./base.js";
import { scheduleOneDeductions } from "./deductions.js";
import { giftDeduction, reliefFundDeduction } from "./gifts.js";
import { assessableIncome } from "./income.js";
import { retirementDeduction } from "./retirement.js";

export const totalDeductions = variable(
  variableId("total_deductions"),
  "money",
  say("Total deductions", "जम्मा कट्टी"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, sections 12, 12kha and 63 and Schedule 1, section 1",
      deps: {
        assessable: assessableIncome,
        retirement: retirementDeduction,
        scheduleOne: scheduleOneDeductions,
        gifts: giftDeduction,
        reliefFund: reliefFundDeduction,
      },
      run: (get, op) =>
        op.min(
          say("Deductions, up to the income itself", "आयसम्मको कट्टी"),
          op.sum(
            say("All deductions", "सबै कट्टी"),
            get.retirement(),
            get.scheduleOne(),
            get.gifts(),
            get.reliefFund(),
          ),
          get.assessable(),
        ),
    }),
  ],
);

export const taxableIncome = variable(
  variableId("taxable_income"),
  "money",
  say("Taxable income", "करयोग्य आय"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, section 5",
      deps: { assessable: assessableIncome, deductions: totalDeductions },
      run: (get, op) =>
        op.subtractToZero(
          say("Income after deductions", "कट्टीपछिको आय"),
          get.assessable(),
          get.deductions(),
        ),
    }),
  ],
);
