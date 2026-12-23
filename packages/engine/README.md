# @niyamkit/engine

A small engine for rules as code: exact money, dated values, sources, and a trace of every step. No
dependencies.

It holds no rule of any country, but it was made for Nepal, and that shows in two places. Every label
has an English and a Nepali text (`en` and `ne`), and money has two decimals, called rupee and paisa.

```js
import { compile, evaluate, formula, input, param, variable } from "@niyamkit/engine";
```

- `param` is a value of the law with its dates and sources, `input` a question to a person, and
  `variable` a result with one `formula` for each version of the law.
- `compile` checks the rules once: no cycles, no two values for one day, no value without a source.
- `evaluate` answers for one span of time, or says why it cannot.

The [example of a made-up country][example] is complete in 50 lines. [How it works][how] explains the
ideas. For ready rules, use `@niyamkit/nepal`.

[example]: ../../examples/another-country.mjs
[how]: ../../docs/how-it-works.md

Apache-2.0.
