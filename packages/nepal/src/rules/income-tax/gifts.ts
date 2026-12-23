// SPDX-License-Identifier: Apache-2.0
import { formula, isPositive, NO_MONEY, variable } from "@niyamkit/engine";
import { say } from "../../say.js";
import { EVERY_YEAR, param, variableId } from "./base.js";
import { scheduleOneDeductions } from "./deductions.js";
import { assessableIncome } from "./income.js";
import * as inputs from "./inputs.js";
import { retirementDeduction } from "./retirement.js";

/** Section 2 defines "adjusted taxable income": taxable income as if no gift had been made. */
export const giftDeduction = variable(
  variableId("gift_deduction"),
  "money",
  say("Deduction for gifts to charity", "चन्दा कट्टी"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, sections 2(kana1) and 12(2)",
      deps: {
        gifts: inputs.charityGifts,
        assessable: assessableIncome,
        retirement: retirementDeduction,
        scheduleOne: scheduleOneDeductions,
        beforeScheduleOne: param("gift_share_before_schedule_1", "bool"),
        share: param("gift_share", "ratio"),
        cap: param("gift_cap", "money"),
      },
      run: (get, op) => {
        if (!isPositive(get.gifts())) return NO_MONEY;
        const others = get.beforeScheduleOne() ? [] : [get.scheduleOne()];
        return op.min(
          say(
            "Least of the gifts, the cap and the share of adjusted taxable income",
            "चन्दा, सीमा र समायोजित करयोग्य आयको हिस्सामध्ये सबैभन्दा कम",
          ),
          get.gifts(),
          get.cap(),
          op.times(
            say("Share of adjusted taxable income", "समायोजित करयोग्य आयको हिस्सा"),
            op.subtractToZero(
              say("Adjusted taxable income", "समायोजित करयोग्य आय"),
              get.assessable(),
              op.sum(
                say("Deductions that come first", "पहिले घटाइने कट्टी"),
                get.retirement(),
                ...others,
              ),
            ),
            get.share(),
          ),
        );
      },
    }),
  ],
);

export const reliefFundDeduction = variable(
  variableId("relief_fund_deduction"),
  "money",
  say("Deduction for government relief funds", "सरकारी राहत कोषको योगदान कट्टी"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, section 12kha",
      deps: { gifts: inputs.reliefFundGifts },
      run: (get) => get.gifts(),
    }),
  ],
);
