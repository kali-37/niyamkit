# 1. TypeScript, and an engine of our own

Accepted, December 2026.

**Context.** OpenFisca is the best known rules engine. It is written in Python, stores money as
32-bit floats, and is under AGPL-3.0, which asks for the source of a changed version that people use
over a network. We did not want users to have to work out what that means for them. We want exact
money, a page that calculates in the visitor's browser, and a service that fits a small Worker.

**Decision.** Write a small engine in TypeScript with no dependencies. Borrow ideas, not code: dated
values, formulas that name what they need, and a trace.

**Consequences.** One program runs in the browser, on Cloudflare and in Node. We lose the tools
around OpenFisca, above all the simulation of whole populations. That was not a goal.

Rattle, a verified language that was published in December 2026, was considered and not used. It is
a research preview that produces machine code for one kind of processor, and this project has to run
in browsers and Workers.
