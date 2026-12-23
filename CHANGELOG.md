# Changelog

Versions follow [Semantic Versioning](https://semver.org). A change in a result is always listed
under one of these headings, because the difference matters to people who relied on the old result:

- **Law**: the law changed.
- **Correction**: the law did not change; Niyamkit was wrong.
- **Engine**: results stay the same.

## Unreleased

### Law

- Income tax on salary and pension, fiscal years 2080/81 to 2083/84.
- Flat tax and turnover tax for small businesses, 2083/84.
- Tax on foreign income from software, consultancy and social media, 2080/81 to 2083/84.
- Tax withheld from payments, 2083/84.
- Yearly tax on hire vehicles, 2080/81 to 2083/84.
- Social Security Fund contributions, with the 60% floor of Ordinance 16 of 2083.
- Social security allowances, 2083/84.
- A month's pay under the Labour Act, 2082/83 and 2083/84.

### Engine

- First version of the engine, the HTTP API, the calculator page and the watcher.
- The calculator page can link to a payroll service, with `VITE_PAYROLL`. Without it there is no link.
- The calculator page says that it is a beta and that no tax professional has checked it.
- `whatIf` compares the law with a proposal, for one person at a time.
- `pnpm new-year` opens a fiscal year with a gap for every value.
