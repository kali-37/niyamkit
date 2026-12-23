import { DISCLAIMER, fiscalYears, programs } from "@niyamkit/nepal";
import { describe, expect, it, vi } from "vitest";
import { app, type Bindings } from "../src/app.js";
import { callerKey } from "../src/limiter.js";
import openapi from "../src/openapi.json" with { type: "json" };
import { mismatches, named } from "./schema.js";

const QUESTION = {
  program: "income-tax",
  fiscalYear: "2083/84",
  inputs: { filing: "single", employment_income: "6000000" },
};
/** One question for each program, plus one with everything that a report can hold. */
const cases = [
  { ...QUESTION, inputs: { ...QUESTION.inputs, filing: "couple", is_woman: true } },
  {
    program: "small-business-tax",
    fiscalYear: "2083/84",
    inputs: {
      turnover: "8000000",
      income: "700000",
      location: "metro",
      trade: "goods",
      is_professional: false,
    },
  },
  {
    program: "foreign-service-tax",
    on: "2026-12-09",
    inputs: { received: "100000", is_in_business: false },
  },
  {
    program: "ssf-contribution",
    from: "2026-12-16",
    to: "2027-01-15",
    inputs: { basic_pay: "20000", total_pay: "50000" },
  },
  { program: "social-allowance", on: "2026-12-20", inputs: { group: "widow", age: "30" } },
  {
    program: "labour-pay",
    on: "2027-01-01",
    inputs: { basic_pay: "20000", total_pay: "30000", in_ssf: false, overtime_hours: "3" },
  },
  { program: "withholding-tax", on: "2026-12-20", inputs: { payment: "dividend", amount: "5000" } },
  { program: "hire-vehicle-tax", fiscalYear: "2083/84", inputs: { vehicle: "car_1300" } },
];
const post = (body: unknown, type = "application/json", env: Bindings = {}) =>
  app.request(
    "/v1/calculate",
    {
      method: "POST",
      headers: { "content-type": type },
      body: typeof body === "string" ? body : JSON.stringify(body),
    },
    env,
  );

describe("GET", () => {
  it("lists the programs, the years and the inputs", async () => {
    const response = await app.request("/v1/programs");
    const body = (await response.json()) as { programs: { id: string }[]; fiscalYears: object[] };
    expect(response.headers.get("cache-control")).toContain("max-age");
    expect(body.programs.map(({ id }) => id)).toEqual(programs.map(({ id }) => id));
    expect(body.fiscalYears).toHaveLength(fiscalYears.length);
    expect(mismatches(body, named("Programs"))).toEqual([]);
  });

  it("gives a source for every parameter", async () => {
    const body = (await (await app.request("/v1/parameters")).json()) as {
      parameters: { entries: { force: string; citations: { url: string }[] }[] }[];
    };
    const entries = body.parameters.flatMap((parameter) => parameter.entries);
    expect(entries.length).toBeGreaterThan(50);
    expect(entries.every(({ force, citations }) => citations[0] || force === "assumption")).toBe(
      true,
    );
  });

  it("answers as described, with the other readings", async () => {
    const body = await (await app.request("/v1/parameters")).json();
    expect(mismatches(body, named("Parameters"))).toEqual([]);
    // As a boolean, because a failed match would print the whole body.
    expect(JSON.stringify(body).includes('"alternatives":[{')).toBe(true);
  });

  it("describes exactly the routes that exist", async () => {
    expect(await (await app.request("/v1/openapi.json")).json()).toEqual(openapi);
    const served = app.routes.filter(({ path, method }) => path !== "/*" && method !== "ALL");
    expect(new Set(served.map(({ path }) => path))).toEqual(new Set(Object.keys(openapi.paths)));
  });

  it("does not take incomes from an address", async () => {
    const response = await app.request("/v1/calculate?income=1");
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("POST");
  });
});

describe("POST /v1/calculate", () => {
  it("answers with the result, the sources and the disclaimer, and forbids storing it", async () => {
    const response = await post(QUESTION);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("content-security-policy")).toContain("default-src 'none'");
    expect(response.headers.get("strict-transport-security")).toBe("max-age=31536000");
    expect(await response.json()).toMatchObject({
      results: { tax: "1245000.00" },
      status: "official",
      meta: { disclaimer: DISCLAIMER },
    });
  });

  it("has a question for every program", () => {
    expect(new Set(cases.map(({ program }) => program))).toEqual(
      new Set(programs.map(({ id }) => id)),
    );
  });

  it("says 422 when there is no reviewed law for the time", async () => {
    const response = await post({
      program: "social-allowance",
      on: "2026-01-20",
      inputs: { group: "widow", age: "30" },
    });
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: { code: "NO_LAW_FOR_PERIOD" } });
  });

  it.each(cases)("answers $program as described", async (question) => {
    expect(mismatches(await (await post(question)).json(), named("Report"))).toEqual([]);
  });

  it.each<[unknown, string]>([
    ["{", "not valid JSON"],
    [[], "JSON object"],
    [null, "JSON object"],
    [{ ...QUESTION, debug: true }, "Allowed fields"],
    [{ ...QUESTION, program: "nope" }, "no such program"],
    [{ ...QUESTION, program: ["income-tax"] }, "must be text"],
    [{ ...QUESTION, inputs: [] }, "inputs"],
    [{ ...QUESTION, on: "2026-08-01" }, "Give the time"],
    [{ ...QUESTION, fiscalYear: 2083 }, "Give the time"],
    [{ ...QUESTION, inputs: { filing: "single" } }, "Salary for the year"],
    [{ ...QUESTION, inputs: { ...QUESTION.inputs, employment_income: 5 } }, "as text"],
  ])("refuses %j with a reason", async (body, reason) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    const answer = (await response.json()) as { error: { message: { en: string } } };
    expect(answer.error.message.en).toContain(reason);
  });

  it("answers 422 when there is no rule, instead of guessing", async () => {
    const inputs = { ...QUESTION.inputs, has_other_income: true };
    const response = await post({ ...QUESTION, inputs });
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: { code: "UNSUPPORTED_CASE" } });
    const old = await post({ ...QUESTION, fiscalYear: "1999/00" });
    expect(old.status).toBe(422);
    expect(await old.json()).toMatchObject({ error: { covered: fiscalYears } });
  });

  it("never repeats what was sent", async () => {
    const inputs = { ...QUESTION.inputs, employment_income: "7654321x" };
    expect(await (await post({ ...QUESTION, inputs })).text()).not.toContain("7654321");
  });

  it("limits the type, the size and the rate", async () => {
    expect((await post(QUESTION, "text/plain")).status).toBe(415);
    expect((await post({ ...QUESTION, inputs: { x: "9".repeat(20_000) } })).status).toBe(413);
    const limit = vi.fn(async () => ({ success: false }));
    expect((await post(QUESTION, "application/json", { LIMITER: { limit } })).status).toBe(429);
    expect(limit).toHaveBeenCalledOnce();
  });

  it("goes on when the limiter fails", async () => {
    const limit = vi.fn(() => Promise.reject(new Error("down")));
    expect((await post(QUESTION, "application/json", { LIMITER: { limit } })).status).toBe(200);
  });

  it.each([
    ["203.0.113.7", "203.0.113.7"],
    ["2001:db8:1:2:3:4:5:6", "2001:db8:1:2"],
    ["2001:db8::6", "2001:db8:0:0"],
    ["::1", "0:0:0:0"],
    [undefined, "unknown"],
  ])("counts %s as %s", (address, key) => expect(callerKey(address)).toBe(key));
});
