# Worked examples

Plain JSON, so that a program in any language can check itself against them.

- `program` and `inputs` are those of `GET /v1/programs`. The time is `fiscalYear`, `on`, or `from`
  and `to`.
- `expect` lists results that must match exactly. Amounts are rupees as text.
- `refused` stands in place of `expect` where there must be no result. It is the `code` of the reason.
- `basis` says who vouches for the result: `official` (printed by a government office), `published`
  (printed by a named third party) or `derived` (worked out here from the cited law).
- `origin` says where it was found.
