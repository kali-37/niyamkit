# 4. Values in JSON, formulas in TypeScript

Accepted, December 2026.

**Context.** Tax people can check a table but not a program. Formulas have branches that turn ugly in
YAML or JSON, and errors there show up late.

**Decision.** Numbers, dates and sources are JSON, checked when they load. Formulas are TypeScript,
checked by the compiler.

**Consequences.** Correcting a rate needs no code. A new kind of rule does.
