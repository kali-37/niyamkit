# @niyamkit/nepal

Nepal's tax and benefit rules, each with its dates and its source.

```js
import { calculate, explain } from "@niyamkit/nepal";

const answer = calculate(
  "income-tax",
  { fiscalYear: "2083/84" },
  { filing: "single", employment_income: "1200000" },
);
if (answer.ok)
  console.log(answer.report.results.tax); // 30000.00
else console.log(explain(answer.problem).en); // or .ne for Nepali
```

- `programs` lists what can be calculated, for which time (`per`), and with which inputs.
- `yearsOf(program)` lists the fiscal years for which it has reviewed values.
- `whatIf(program, when, inputs, changes)` compares the law with a proposal. `changes` holds new
  values by the id of a parameter, as listed in `docs/parameters.md`. See `examples/reform.mjs`.
- Without a verified rule there is no number: `answer.ok` is false and `answer.problem` says why.

**Unofficial.** Not tax or legal advice. Not affiliated with the Government of Nepal.

Apache-2.0.
