// SPDX-License-Identifier: Apache-2.0
import { formula, isPositive, NO_MONEY, variable } from "@niyamkit/engine";
import { say } from "../../say.js";
import { EVERY_YEAR, param, variableId } from "./base.js";
import { assessableIncome } from "./income.js";
import * as inputs from "./inputs.js";

export const retirementDeduction = variable(
  variableId("retirement_deduction"),
  "money",
  say("Retirement contribution deducted", "अवकाश योगदान कट्टी"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, section 63; Income Tax Rules, rule 21",
      deps: {
        fund: inputs.retirementFund,
        contribution: inputs.retirementContribution,
        assessable: assessableIncome,
        share: param("retirement_share", "ratio"),
        ssfCap: param("retirement_cap_ssf", "money"),
        otherCap: param("retirement_cap_other", "money"),
      },
      run: (get, op) => {
        const hasFund = get.fund() !== "none";
        const hasAmount = isPositive(get.contribution());
        if (!hasFund && !hasAmount) return NO_MONEY;
        if (!hasFund) {
          op.unsupported(
            say("Say which fund the contribution went to", "योगदान कुन कोषमा गएको हो, रोज्नुहोस्"),
          );
        }
        if (!hasAmount) {
          op.unsupported(
            say(
              "Say how much was paid into the fund, or choose no fund",
              "कोषमा जम्मा भएको रकम भर्नुहोस्, नभए कोष छैन रोज्नुहोस्",
            ),
          );
        }
        return op.min(
          say(
            "Least of the contribution, the cap and the share of income",
            "योगदान, सीमा र आयको हिस्सामध्ये सबैभन्दा कम",
          ),
          get.contribution(),
          get.fund() === "ssf" ? get.ssfCap() : get.otherCap(),
          op.times(
            say("Share of assessable income", "निर्धारणयोग्य आयको हिस्सा"),
            get.assessable(),
            get.share(),
          ),
        );
      },
    }),
  ],
);
