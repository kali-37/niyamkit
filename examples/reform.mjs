// SPDX-License-Identifier: Apache-2.0
// What would people pay if the 1% band ended at 12 lakh and not at 10? Not a real proposal.
// Run "pnpm build" once, then: node examples/reform.mjs
import { explain, whatIf } from "@niyamkit/nepal";

const PROPOSAL = {
  "np.income_tax.param.bands_single": [
    { upTo: "1200000", rate: "0.01" },
    { upTo: "1500000", rate: "0.1" },
    { upTo: "2500000", rate: "0.2" },
    { upTo: "4000000", rate: "0.27" },
    { upTo: null, rate: "0.29" },
  ],
};
/** How many people earn how much a year. Invented numbers: use a survey for real work. */
const PEOPLE = [
  { count: 600, salary: "800000" },
  { count: 300, salary: "1300000" },
  { count: 90, salary: "2400000" },
  { count: 10, salary: "6000000" },
];

let cost = 0;
for (const { count, salary } of PEOPLE) {
  const inputs = { filing: "single", employment_income: salary };
  const answer = whatIf("income-tax", { fiscalYear: "2083/84" }, inputs, PROPOSAL);
  if (!answer.ok) throw new Error(explain(answer.problem).en);
  const { law, proposal } = answer.comparison;
  cost += count * (Number(law.tax) - Number(proposal.tax));
  process.stdout.write(`Salary ${salary}: Rs ${law.tax} now, Rs ${proposal.tax} then\n`);
}
process.stdout.write(`For these 1000 people the state would lose Rs ${cost} a year\n`);
