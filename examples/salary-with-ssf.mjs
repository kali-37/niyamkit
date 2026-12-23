// SPDX-License-Identifier: Apache-2.0
// From a month's pay to the yearly tax of a member of the Social Security Fund.
// Run "pnpm build" once, then: node examples/salary-with-ssf.mjs
import { calculate, explain } from "@niyamkit/nepal";

const BASIC_PAY = 100_000;
const ALLOWANCES = 40_000;
const MONTHS = 12;

const ask = (...question) => {
  const answer = calculate(...question);
  if (!answer.ok) throw new Error(explain(answer.problem).en);
  return answer.report.results;
};

const month = ask(
  "ssf-contribution",
  { on: "2027-01-01" },
  { basic_pay: `${BASIC_PAY}`, total_pay: `${BASIC_PAY + ALLOWANCES}` },
);

// The employer's part counts as income, and both parts together count as the contribution.
const yearly = (monthly) => (Number(monthly) * MONTHS).toFixed(2);
const employerPart = Number(month.employer_contribution);
const year = ask(
  "income-tax",
  { fiscalYear: "2083/84" },
  {
    filing: "single",
    employment_income: yearly(BASIC_PAY + ALLOWANCES + employerPart),
    retirement_fund: "ssf",
    retirement_contribution: yearly(month.total_contribution),
  },
);

process.stdout.write(`Paid into the fund each month: Rs ${month.total_contribution}\n`);
process.stdout.write(`Deducted for the year: Rs ${year.retirement_deduction}\n`);
process.stdout.write(`Tax for the year: Rs ${year.tax}\n`);
