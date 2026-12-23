// SPDX-License-Identifier: Apache-2.0
import { compareMoney, formula, input, type Label, type Param, variable } from "@niyamkit/engine";
import data from "../data/social-security-fund.json" with { type: "json" };
import { since } from "../fiscal-year.js";
import { paramsFrom } from "../load.js";
import { say } from "../say.js";

/** Monthly contributions to the contribution-based Social Security Fund, formal sector. */
const PREFIX = "np.ssf";
const param = paramsFrom(data, PREFIX);
const ALL_YEARS = since("2080/81");
const LAW = "Contribution-based Social Security Act 2074, section 7";

export const inputs = {
  basicPay: input(
    `${PREFIX}.input.basic_pay`,
    "money",
    say("Basic pay for the month", "मासिक आधारभूत पारिश्रमिक"),
  ),
  totalPay: input(
    `${PREFIX}.input.total_pay`,
    "money",
    say("Total pay for the month", "मासिक कुल पारिश्रमिक"),
    {
      help: say(
        "Basic pay and regular allowances. Which allowances count is not settled yet.",
        "आधारभूत पारिश्रमिक र नियमित भत्ता। कुन भत्ता गनिन्छ भन्ने टुङ्गो लागेको छैन।",
      ),
    },
  ),
};

const base = variable(
  `${PREFIX}.contribution_base`,
  "money",
  say("Pay that contributions are based on", "योगदानयोग्य आय"),
  [
    formula("money", {
      period: ALL_YEARS,
      law: `${LAW}(1ka)`,
      deps: { ...inputs, floorShare: param("floor_share", "ratio") },
      run: (get, op) => {
        if (compareMoney(get.basicPay(), get.totalPay()) > 0) {
          op.unsupported(
            say("Basic pay is more than total pay", "आधारभूत पारिश्रमिक कुल पारिश्रमिकभन्दा बढी भयो"),
          );
        }
        const floor = op.times(
          say("Smallest base allowed", "न्यूनतम योगदानयोग्य आय"),
          get.totalPay(),
          get.floorShare(),
        );
        return op.max(
          say("Basic pay, or the floor if higher", "आधारभूत पारिश्रमिक वा न्यूनतम सीमामध्ये बढी"),
          get.basicPay(),
          floor,
        );
      },
    }),
  ],
);

const contribution = (name: string, label: Label, rate: Param<"ratio">) =>
  variable(`${PREFIX}.${name}`, "money", label, [
    formula("money", {
      period: ALL_YEARS,
      law: LAW,
      deps: { base, rate },
      run: (get, op) => op.times(label, get.base(), get.rate()),
    }),
  ]);

export const employee = contribution(
  "employee_contribution",
  say("Taken from the employee's pay", "श्रमिकको पारिश्रमिकबाट कट्टी"),
  param("employee_rate", "ratio"),
);
export const employer = contribution(
  "employer_contribution",
  say("Added by the employer", "रोजगारदाताले थप्ने"),
  param("employer_rate", "ratio"),
);

const total = variable(
  `${PREFIX}.total_contribution`,
  "money",
  say("Total paid into the fund", "कोषमा जम्मा हुने रकम"),
  [
    formula("money", {
      period: ALL_YEARS,
      law: LAW,
      deps: { employee, employer },
      run: (get, op) => op.sum(say("Both parts", "दुवै योगदान"), get.employee(), get.employer()),
    }),
  ],
);

/** The headline result comes first. */
export const outputs = [total, employee, employer, base] as const;
