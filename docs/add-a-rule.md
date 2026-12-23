# Add a rule

This guide adds an invented deduction, for buying a bicycle, to the income tax. The other programs
work the same way.

## 1. Read the law

Open the official document and find the section, the page, the amount, and the first and last day.
Look at the page itself, not at text that a tool copied out of it.

## 2. Add the source

If it is new, add it to `packages/nepal/src/data/sources.json`. Link the page of the publisher. Do
not copy the document into this repository. `currentUntil` is the first day on which the law may
differ from the document, which is often the first day of the next fiscal year.

## 3. Add the value

Add an entry to the JSON file of the program:

```json
"np.income_tax.param.bicycle_cap": {
  "kind": "money",
  "label": { "en": "Bicycle deduction cap", "ne": "साइकल छुट सीमा" },
  "entries": [
    {
      "years": ["2083/84", "2083/84"],
      "value": "3000",
      "status": "official",
      "force": "act",
      "citations": [{ "source": "fa-2083", "locator": "s.57(26), p.201" }]
    }
  ]
}
```

- `years` names the first and the last fiscal year. For a change inside a year, write `from` and `to`
  instead, as `2026-12-08`. `to` is the first day that no longer counts.
- `kind` is `money`, `ratio`, `int`, `bool`, `code` or `bands`. Numbers are always text.
- `status` and `force` are explained in [How it works](how-it-works.md).
- `p.` in `locator` means the page number of the PDF file, not the one printed on the page.
- If you read a place as extracted text and not on the page, add `"method": "machine"` to the citation.
- If sources disagree, use the status `disputed` and list the other value under `alternatives`.
- If you know that there is a rule but have not read it, add it to `gaps`, with a reason in both
  languages. The answer is then that reason and not a number.

## 4. Use it in a formula

Add the question to `packages/nepal/src/rules/income-tax/inputs.ts`, and a variable to `deductions.ts`:

```ts
const bicycleDeduction = variable(
  variableId("bicycle_deduction"),
  "money",
  say("Bicycle deduction", "साइकल छुट"),
  [
    formula("money", {
      period: yearsFrom("2080/81", "2082/83"),
      law: "No such deduction before the Finance Act 2083",
      deps: {},
      run: () => NO_MONEY,
    }),
    formula("money", {
      period: since("2083/84"),
      law: "Income Tax Act, Schedule 1, section 1(99)",
      deps: { price: inputs.bicyclePrice, cap: param("bicycle_cap", "money") },
      run: (get, op) =>
        isPositive(get.price())
          ? op.min(say("Price, up to the cap", "सीमासम्मको मूल्य"), get.price(), get.cap())
          : NO_MONEY,
    }),
  ],
);
```

Put it above `scheduleOneDeductions` in the same file, and name it there twice: in `deps` and in
`op.sum`. Two things matter in the formula:

- The first version covers the years before the rule. Without it, those years stop with "no verified
  rule".
- The price is asked for first. So a person without a bicycle never reads the cap, and a doubt about
  the cap does not lower the trust in that person's result.

## 5. Prove it

1. Add worked examples to a file in `cases/`. Say in `basis` where each result comes from: `official`,
   `published` or `derived`. A test changes every value a little, up and down, and fails until an
   example notices both. A price far above the cap holds the cap:

   ```json
   {
     "name": "A bicycle above the cap",
     "program": "income-tax",
     "fiscalYear": "2083/84",
     "inputs": { "filing": "single", "employment_income": "1200000", "bicycle_price": "90000" },
     "expect": { "total_deductions": "3000.00" },
     "basis": "derived",
     "origin": "Worked by hand from the Act"
   }
   ```

2. Add the rule to `oracle/oracle.py`, written from the source and not from the TypeScript: the name of
   the amount in `MONEY_FIELDS`, and the rule in `deductions`. Give it a "0" in `case()` of
   `oracle/test_oracle.py`, and test it there.
3. Add the question to `packages/nepal/test/oracle.test.ts` in three places: `person`, `forOracle` and
   `forEngine`. A test fails if you forget.

```sh
pnpm format
pnpm reference   # writes docs/parameters.md again
pnpm check
```

## 6. Say what changed

Add a line to `CHANGELOG.md` under **Unreleased**. A maintainer raises the version at the release.

## When a new fiscal year starts

Take the first day of the year after it from the official calendar, and run:

```sh
pnpm new-year 2084/85 2028-07-16   # an example, not a checked date
pnpm format && pnpm reference && pnpm check
```

This opens the year. Every value gets a gap for it, and no number is copied, so nothing is calculated
for that year yet. Now work through the values, one program at a time:

1. Search the JSON file for the new year. At each gap, read this year's document.
2. If the value is the same, end the last entry with the new year and cite this year's document too.
   If it changed, add an entry. Then delete the gap.
3. Read the sections behind the formulas again. If one changed, give the variable a new formula.
4. Add the year to `oracle/oracle.py`, from the source, and at least one case for each program.
5. Change the address of the gazette in `packages/watcher/src/pages.ts`.

A program offers the new year as soon as its last gap is gone.
