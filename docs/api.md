# Use the API

The API answers the same questions as the package `@niyamkit/nepal`. It keeps no data and needs no
key. There is no public server yet. Start it on your own computer with `pnpm build` and then
`pnpm --filter @niyamkit/api dev`.

| Request                | Answer                                                                    |
| ---------------------- | ------------------------------------------------------------------------- |
| `GET /v1/programs`     | What can be calculated, with the inputs, the results and the fiscal years |
| `GET /v1/parameters`   | Every value of the law, with its dates and sources                        |
| `POST /v1/calculate`   | One result                                                                |
| `GET /v1/openapi.json` | The full description in OpenAPI 3.1                                       |

```sh
curl -s http://localhost:8787/v1/calculate \
  -H 'content-type: application/json' \
  -d '{
    "program": "income-tax",
    "fiscalYear": "2083/84",
    "inputs": { "filing": "single", "employment_income": "1200000" }
  }'
```

## The question

- `per` in `/v1/programs` says what time a program works with. For `year` send `fiscalYear`. For `month`
  and `day` send a day as `on`. `from` and `to` also work, and `to` is the first day that no
  longer counts.
- Amounts are rupees as text, with at most two decimals. Whole numbers are text too.

## The answer

- **422 is a real answer.** It means that the request is fine but there is no verified rule for it.
  Show the reason to your user. Do not fall back to an older year.
- Show the `status` and the disclaimer in `meta` next to every result.
- `results`: the results by name. The headline result is the first of `outputs` in `/v1/programs`.
- `checked`: whether a person has compared every value with its source. `status` says where a value
  was read, and not that anybody confirmed it.
- `otherReadings`: the results that change if an unclear point goes the other way.
- `assumed`: what you left out, and what was taken instead.
- `unread`: what you sent but no rule used.
- `values`: each value of the law that was used, with its status and sources.
- `steps` and `laws`: the arithmetic, and the section behind each part.

| Status code   | Meaning                                                                        |
| ------------- | ------------------------------------------------------------------------------ |
| 400           | Something in the question is wrong. For a wrong input, `error.inputs` names it |
| 405, 413, 415 | Not a POST, more than 16 KB, or not sent as `application/json`                 |
| 422           | The question is fine, but there is no verified rule                            |
| 429           | More than 60 questions in a minute from one address                            |

Every error has a `code` for programs and a `message` for people, in English and Nepali.

Incomes are private. The API takes them only in the body of a POST, never in an address, and neither
logs nor repeats them. If even that is too much, use the package in your own program: it makes no
network requests at all.
