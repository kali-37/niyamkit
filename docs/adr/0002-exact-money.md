# 2. Exact fractions, and no silent rounding

Accepted, December 2026.

**Context.** Floats lose paisa. Whole paisa are not enough either: a third of an income, or 0.25% of
a turnover, need not be a whole number of paisa, and rounding each step adds up.

**Decision.** An amount is a fraction of two whole numbers. Rounding is an explicit step with an
explicit direction, and a formula may use it only where a law says so.

**Consequences.** Results are exact, and a second program can be compared with `===`. Input and
output are text, which surprises people at first.
