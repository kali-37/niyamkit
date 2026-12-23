// SPDX-License-Identifier: Apache-2.0
import {
  compareMoney,
  formula,
  isPositive,
  type Label,
  type Money,
  NO_MONEY,
  type Ratio,
  variable,
} from "@niyamkit/engine";
import { say } from "../../say.js";
import { EVERY_YEAR, param, variableId } from "./base.js";
import * as inputs from "./inputs.js";

/** Pay in money plus what a car or a house from the employer counts for. */
export const employmentTotal = variable(
  variableId("employment_total"),
  "money",
  say("Salary with benefits in kind", "सुविधासहितको पारिश्रमिक आय"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, section 27(1)(kha); Income Tax Rules, rules 13 and 14",
      deps: {
        salary: inputs.employmentIncome,
        car: inputs.employerCar,
        house: inputs.employerHouse,
        drawn: inputs.drawnSalary,
        basicOnly: param("benefits_use_basic_salary", "bool"),
        carShare: param("car_share", "ratio"),
        houseShare: param("house_share", "ratio"),
      },
      run: (get, op) => {
        const hasCar = get.car();
        const hasHouse = get.house();
        if (!hasCar && !hasHouse) return get.salary();
        const drawn = get.drawn();
        if (!isPositive(drawn) || compareMoney(drawn, get.salary()) > 0) {
          op.unsupported(
            say(
              "Enter the basic salary, which cannot be more than the whole salary",
              "खाइपाई आएको तलब भर्नुहोस्। यो जम्मा तलबभन्दा बढी हुन सक्दैन",
            ),
          );
        }
        const base = get.basicOnly() ? drawn : get.salary();
        const worth = (label: Label, share: Ratio): Money =>
          op.round(label, op.times(label, base, share), "rupee", "floor");
        return op.sum(
          say("Salary with benefits in kind", "सुविधासहितको पारिश्रमिक आय"),
          get.salary(),
          hasCar ? worth(say("Value of the car", "सवारी साधनको मूल्य"), get.carShare()) : NO_MONEY,
          hasHouse ? worth(say("Value of the house", "घरको मूल्य"), get.houseShare()) : NO_MONEY,
        );
      },
    }),
  ],
);

export const assessableIncome = variable(
  variableId("assessable_income"),
  "money",
  say("Assessable income", "निर्धारणयोग्य आय"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, sections 5 to 8",
      deps: {
        employment: employmentTotal,
        pension: inputs.pensionIncome,
        hasOtherIncome: inputs.hasOtherIncome,
        isResident: inputs.isResident,
      },
      run: (get, op) => {
        if (!get.isResident()) {
          op.unsupported(
            say("Only residents of Nepal are covered", "नेपालका बासिन्दालाई मात्र समेटिएको छ"),
          );
        }
        if (get.hasOtherIncome()) {
          op.unsupported(
            say("Only salary and pension income are covered", "तलब र निवृत्तभरण आय मात्र समेटिएको छ"),
          );
        }
        return op.sum(say("Salary and pension", "तलब र निवृत्तभरण"), get.employment(), get.pension());
      },
    }),
  ],
);
