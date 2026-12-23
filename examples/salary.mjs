// SPDX-License-Identifier: Apache-2.0
// Run "pnpm build" once, then: node examples/salary.mjs
import { calculate, explain } from "@niyamkit/nepal";

const answer = calculate(
  "income-tax",
  { fiscalYear: "2083/84" },
  { filing: "single", employment_income: "1200000" },
);

if (answer.ok) {
  const { results, status, values } = answer.report;
  process.stdout.write(`Tax for the year: Rs ${results.tax} (${status})\n`);
  for (const { label, citations } of values) {
    process.stdout.write(`- ${label.en}: ${citations.map(({ title }) => title).join("; ")}\n`);
  }
} else {
  process.stdout.write(`${explain(answer.problem).en}\n`);
}
