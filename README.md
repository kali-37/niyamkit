# Niyamkit

Nepal's tax and benefit rules as open code. Every rate carries its dates, its source and an honest
note about how sure it is.

नेपालको कर र भत्ताका नियम, खुला कोडमा। हरेक दरसँग लागू मिति, स्रोत र कति पक्का छ भन्ने टिप्पणी छ।

> **Unofficial.** Niyamkit is not tax or legal advice and has no link to the Government of Nepal or
> the Inland Revenue Department. Check with the tax office or a licensed professional before you act
> on a result.

## Try it in a minute

You need [Node.js](https://nodejs.org) 22.18 or later and [pnpm](https://pnpm.io) 10.

```sh
# in a copy of this repository
pnpm install
pnpm build
node examples/salary.mjs
```

One function answers every question:

```js
import { calculate, explain } from "@niyamkit/nepal";

const answer = calculate(
  "income-tax",
  { fiscalYear: "2083/84" },
  { filing: "single", employment_income: "1200000" },
);

if (answer.ok) {
  answer.report.results.tax; // "30000.00", in rupees
  answer.report.status; // "official"
  answer.report.values[0]?.citations; // where each rate was read
} else {
  explain(answer.problem).en; // why there is no result, also in Nepali as .ne
}
```

**Not on npm yet.** Until the first release, use it inside this repository, as the
[examples](examples) do. `examples/salary-with-ssf.mjs` goes from a month's pay to the yearly tax of
a member of the Social Security Fund.

A second function compares the law with a proposal. `whatIf` answers "what would this person pay if
the first band ended at 12 lakh?", for one person or, in a loop, for a whole survey.
`examples/reform.mjs` shows how.

Amounts are text on purpose. JavaScript numbers lose paisa, so the engine uses exact fractions.

To run the calculator page, use `pnpm --filter @niyamkit/web dev`.

## What it covers

| Question                                                                                                  | Fiscal years       | Weakest source used                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Income tax on a salary or pension                                                                         | 2080/81 to 2083/84 | Official for the bands. Some deductions are disputed or unclear, and the result says so                                                                             |
| Flat tax (D-01) and turnover tax (D-02) of a small business                                               | 2083/84            | Official. That professionals may use D-01 is this project's reading                                                                                                 |
| Tax on foreign income from software, consultancy or social media, for people not in business              | 2080/81 to 2083/84 | Official                                                                                                                                                            |
| Tax withheld from a payment: rent, fees, interest, contracts, land and more                               | 2083/84            | Official                                                                                                                                                            |
| Yearly income tax on hire vehicles                                                                        | 2080/81 to 2083/84 | Official                                                                                                                                                            |
| Social Security Fund contributions, with the 60% floor of December 2026                                   | 2080/81 to 2083/84 | The split of 11% and 20% is official since April 2025, and from a law firm before that. The floor is official. That there was none before is this project's reading |
| A month's pay under the Labour Act: minimum wage, overtime, provident fund, gratuity and festival payment | 2082/83 to 2083/84 | Official. The hourly rate for overtime is this project's reading                                                                                                    |
| Social security allowances                                                                                | 2083/84            | Official                                                                                                                                                            |

[Every value with its source](docs/parameters.md) · [Known gaps](docs/known-gaps.md) ·
[What the words mean](docs/words.md)

**When there is no verified rule, there is no number.** The engine stops and says why. It never
carries last year's rate into a new year.

## Why another calculator?

Nepal has good tax calculators that show a number. Niyamkit is for people who have to defend the
number: it shows the section of the Act, the steps, and what the result becomes if an unclear
point goes the other way.

If you only need a small payroll function, look at
[nepali-tax-pro-max](https://github.com/l3lackcurtains/nepali-tax-pro-max) first. It also covers
value added tax, which Niyamkit does not.

## How it is built

| Folder                                 | What it holds                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------------- |
| [`packages/engine`](packages/engine)   | A small rules engine with no dependencies. It holds no rule of Nepal                |
| [`packages/nepal`](packages/nepal)     | The rules: dated values in JSON, formulas in TypeScript                             |
| [`packages/watcher`](packages/watcher) | Looks at government sites once a day and opens an issue when a law may have changed |
| [`apps/api`](apps/api)                 | An HTTP API for one Cloudflare Worker                                               |
| [`apps/web`](apps/web)                 | A calculator page. It calculates in the browser and sends nothing                   |
| [`cases`](cases)                       | Worked examples as plain JSON, for any program in any language                      |
| [`oracle`](oracle)                     | A second income tax program in Python, written separately to check the first        |

[How it works](docs/how-it-works.md) · [Use the API](docs/api.md) ·
[Put it online](docs/deploy.md) · [The watcher](docs/watcher.md) · [Decisions](docs/adr)

## How the results are checked

- Worked examples in `cases/`. For the income tax some come from the tax office and from
  accountants. For the other programs all were worked out by this project from the cited law.
- A second income tax program in Python, first written by an AI that was not shown the first one. The
  newest rules were added to both by one author, and then checked once against a third, blind program.
  Both must agree to the last fraction of a paisa for thousands of random people. This finds slips
  in the arithmetic, not a wrong reading of the law.
- Every rate, amount and age limit is held by at least one example. A test changes each of them a
  little, up and down, and fails when no example notices.
- General laws, for example that a raise never lowers what you keep.
- The rules do not load when a value has no source, or calls itself official without a government
  source that covers its last day.
- An answer of the API for every program is compared with its own description.

Run it all with `pnpm check`.

## Help

The most useful thing you can do is to check one value against its source and
[say what you found](CONTRIBUTING.md). So far every value was read by an AI, not by a named person;
see [AI disclosure](AI_DISCLOSURE.md).

## Who decides

One maintainer decides today. Decisions are written down in [`docs/adr`](docs/adr). Anyone who has
landed five good changes may ask to become a maintainer.

## Licence

[Apache-2.0](LICENSE). You may use it in paid and closed products, if you keep the notices. The
licence covers this code. It gives no rights in the government's own documents, which are linked
and not copied.
