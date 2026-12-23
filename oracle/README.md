# The second program

`oracle.py` calculates the income tax on its own. It was written from the [reading notes](readings.md) of the law,
without sight of the TypeScript. The rules from R9 on (the medical cap, a car or a house from the employer, and gifts)
were added to both by one author. A third program was then written from the notes alone, by an AI that saw
neither, and agreed with this one for 60,000 random people. The test `packages/nepal/test/oracle.test.ts` gives both programs
the same random people and expects the same exact result.

Keep them apart: when a rule changes, change this file from the source, never by copying the other
program. If both share a misreading of the law, this check cannot find it.

```sh
python3 -m unittest discover -s oracle
ORACLE_RUNS=200000 pnpm vitest run packages/nepal/test/oracle.test.ts   # about 40 seconds
```
