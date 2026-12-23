import { period } from "@niyamkit/engine";
import { calculate, explain, fiscalYears, type Problem, type When } from "@niyamkit/nepal";
import { describe, expect, it } from "vitest";
import { problemOf, reportFor } from "./ask.js";

const SALARY = { filing: "single", employment_income: "1" };
const PAID = { received: "1", is_in_business: false };
const PAY = { basic_pay: "1", total_pay: "1" };

describe("the time of a question", () => {
  it("may be a fiscal year, a day or a span", () => {
    expect(reportFor("income-tax", { fiscalYear: "2083/84" }, SALARY).period.start).toBe(
      "2026-07-17",
    );
    expect(reportFor("foreign-service-tax", { on: "2026-12-31" }, PAID).period).toEqual({
      start: "2026-12-31",
      end: "2027-01-01",
    });
    const month = { from: "2026-08-17", to: "2026-09-17" };
    expect(reportFor("ssf-contribution", month, PAY).period.end).toBe("2026-09-17");
  });

  it.each<[When, Problem["code"]]>([
    [{ fiscalYear: "2079/80" }, "YEAR_NOT_COVERED"],
    [{ fiscalYear: "toString" }, "YEAR_NOT_COVERED"],
    [{ on: "yesterday" }, "WRONG_TIME"],
    [{ on: "2026-02-30" }, "WRONG_TIME"],
    [{ on: "2026-12-31" }, "WRONG_TIME"],
    [{ from: "2026-09-17", to: "2026-08-17" }, "WRONG_TIME"],
    [{ from: "2026-07-17", to: "2027-07-10" }, "WRONG_TIME"],
  ])("is refused for a yearly tax when it is %j", (when, code) => {
    expect(problemOf(calculate("income-tax", when, SALARY)).code).toBe(code);
  });

  it("is refused when it is longer than the program works with", () => {
    const year = { fiscalYear: "2083/84" };
    expect(problemOf(calculate("ssf-contribution", year, PAY)).code).toBe("WRONG_TIME");
    const twoMonths = { from: "2026-08-17", to: "2026-10-17" };
    expect(problemOf(calculate("ssf-contribution", twoMonths, PAY)).code).toBe("WRONG_TIME");
    const twoDays = { from: "2026-12-01", to: "2026-12-03" };
    expect(problemOf(calculate("foreign-service-tax", twoDays, PAID)).code).toBe("WRONG_TIME");
  });
});

describe("explain", () => {
  const label = { en: "Salary", ne: "तलब" };
  const reason = { en: "Not read", ne: "नपढिएको" };
  const when = period("2026-07-17", "2026-07-18");
  it.each<[Problem, string]>([
    [{ code: "UNKNOWN_PROGRAM" }, "no such program"],
    [{ code: "UNKNOWN_INPUT", inputs: ["x"] }, "does not know"],
    [{ code: "MISSING_INPUT", inputs: ["x"], labels: [label, label] }, "Salary, Salary"],
    [{ code: "INVALID_INPUT", inputs: ["x"], labels: [label], reason }, "Salary: Not read"],
    [{ code: "WRONG_TIME", reason }, "Not read"],
    [{ code: "YEAR_NOT_COVERED", covered: fiscalYears }, fiscalYears[0] as string],
    [{ code: "NO_LAW_FOR_PERIOD", rule: label, period: when, reason }, "Not read"],
    [{ code: "LAW_CHANGES_WITHIN_PERIOD", rule: label, period: when }, "changed inside"],
    [{ code: "UNSUPPORTED_CASE", reason }, "Not read"],
  ])("puts %j into words", (problem, words) => {
    expect(explain(problem).en).toContain(words);
    expect(explain(problem).ne).toMatch(/[\u0900-\u097f]/u);
  });
});
