# Contributing

Thank you. Corrections from people who know Nepali tax practice are worth more here than code.
You may write issues in Nepali or English.

## Report a wrong result

Open the form [Wrong calculation](../../issues/new?template=wrong-calculation.yml). **Never post a
real person's income, PAN or documents.** Change the numbers first.

## Check a value

1. Pick a value in [`docs/parameters.md`](docs/parameters.md) and open its source.
2. Read the page or the scan yourself. Text copied out of Nepali PDFs is often wrong: a tool once
   read 50 lakh where the page says 40 lakh.
3. Find the value in `packages/nepal/src/data/` and add your name and the day to that one entry:
   `"checked": { "by": "Your Name", "on": "2027-01-05" }`. Run `pnpm reference`.
4. Open a pull request, and say in the description what you compared.

## Change or add a rule

Read [Add a rule](docs/add-a-rule.md). A value of the law is accepted only with all four:

1. the Act, rule or notice, with the section and the page,
2. the first and last day it applies,
3. an honest status: `official`, `secondary`, `interpretation` or `disputed`,
4. a worked example in `cases/`.

Never edit the past to fit the present. When a rate changes, end the old entry and add a new one.

## Work on the code

```sh
pnpm install
pnpm check   # lint, types, tests
```

The tests also need Python 3.11 or later, for the second program.

- Keep the engine free of dependencies and free of anything about Nepal.
- Do arithmetic on money through `op`, so that every step can be shown.
- Say in the pull request when AI wrote part of it. You answer for it either way.

## Sign your work

Each commit needs a line `Signed-off-by: Your Name <you@example.com>`, which `git commit -s` adds.
With it you certify the [Developer Certificate of Origin](https://developercertificate.org). A
person must sign; an AI tool cannot.
