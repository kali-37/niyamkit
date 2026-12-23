# How it works

## A rule is a value, a formula, or both

**Values of the law** are data. They live in JSON files in `packages/nepal/src/data`, so that a
person who does not write code can read, check and correct them:

```json
"np.income_tax.param.building_cap": {
  "kind": "money",
  "label": { "en": "Own private building insurance premium cap", "ne": "निजी भवन बीमा प्रिमियम सीमा" },
  "entries": [
    { "years": ["2080/81", "2082/83"], "value": "5000", "status": "official", "…": "…" },
    { "years": ["2083/84", "2083/84"], "value": "10000", "status": "official", "…": "…" }
  ]
}
```

The last year is never left out: a rule that nobody has looked at since last year should stop
working, not carry on in silence. A value that changes inside a year has `from` and `to` instead.

**Formulas** are TypeScript. Each names the values and results it depends on, and can read nothing
else. Reading something it did not name is a compile error.

```ts
formula("money", {
  period: since("2080/81"),
  law: "Income Tax Act, Schedule 1, section 1(12)",
  deps: { premium: inputs.lifePremium, cap: param("life_cap", "money") },
  run: (get, op) =>
    op.min(say("Premium, up to the cap", "सीमासम्मको प्रिमियम"), get.premium(), get.cap()),
});
```

## One question, step by step

1. `compile` checks the rules once, when they load: no cycles, no two values for one day, no value
   without a source.
2. `evaluate` finds the version of each rule that covers the _whole_ period. If the law changed
   inside the period, or no rule covers it, the answer is an error with the reason.
3. Values are read only when a formula needs them. So the trust in a result depends on the values
   that really shaped it.
4. The result takes the lowest status among those values.
5. For each value with another possible reading, the calculation runs again. If the result differs,
   the report shows it.

## How sure is a result?

| Status           | Meaning                                                             |
| ---------------- | ------------------------------------------------------------------- |
| `official`       | Read at a government publication                                    |
| `secondary`      | Found only at accountants, lawyers or the press                     |
| `interpretation` | The law does not settle the point, and this project chose a reading |
| `disputed`       | Sources give different values                                       |

Each value also says what set it (`force`): an `act`, an `ordinance`, a `rule` made under an act,
`guidance` of an office such as its rate sheet, or an `assumption` of this project. And each citation
says how the place was read: from the page itself (`eye`) or from extracted text (`machine`).

## One question, one span of time

A program answers for a fiscal year, a month or a day (`per`). A question for another span is
refused, because the tax for one month of a yearly income would be wrong without any sign of it.

## Exact money

Amounts are fractions of whole numbers, so 1/3 of an income is exactly 1/3. Nothing is rounded while
calculating, unless a law says how, and then the formula says so with `op.round`. No law was found
that rounds the final income tax. Amounts are rounded to the nearest paisa only to be shown, so parts
can differ from their total by a paisa.
