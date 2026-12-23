// SPDX-License-Identifier: Apache-2.0
// The engine alone, with a made-up tax of a made-up country: 10% of pay above a free amount.
// Run "pnpm build" once, then: node examples/another-country.mjs
import {
  compile,
  evaluate,
  formatMoney,
  formula,
  input,
  param,
  parseMoney,
  parseRatio,
  period,
  variable,
} from "@niyamkit/engine";

const say = (en) => ({ en, ne: en });
const YEAR = period("2026-01-01", "2027-01-01");
const law = {
  title: "Pay Tax Act",
  publisher: "Parliament of Examplia",
  url: "https://example.org/pay-tax-act",
  readOn: "2026-01-05",
  currentUntil: "2027-01-01",
  method: "eye",
};
const official = (value, locator) => [
  { period: YEAR, value, status: "official", force: "act", citations: [{ source: law, locator }] },
];

const pay = input("pay", "money", say("Pay for the year"));
const freeAmount = param("free", "money", say("Free amount"), official(parseMoney("5000"), "s.2"));
const rate = param("rate", "ratio", say("Rate"), official(parseRatio("0.1"), "s.3"));
const tax = variable("tax", "money", say("Tax"), [
  formula("money", {
    period: YEAR,
    law: "Pay Tax Act, sections 2 and 3",
    deps: { pay, freeAmount, rate },
    run: (get, op) => {
      const above = op.subtractToZero(say("Above the free amount"), get.pay(), get.freeAmount());
      return op.times(say("Tax"), above, get.rate());
    },
  }),
]);

const outcome = evaluate(compile("1", [tax]), {
  targets: ["tax"],
  period: YEAR,
  inputs: new Map([["pay", parseMoney("70000")]]),
});
if (!outcome.ok) throw new Error(outcome.error.code);
process.stdout.write(`Tax: ${formatMoney(outcome.values.get("tax"))} (${outcome.status})\n`);
