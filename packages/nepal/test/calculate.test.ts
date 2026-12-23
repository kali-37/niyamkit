import { formatMoney, rupees } from "@niyamkit/engine";
import {
  calculate,
  explain,
  findProgram,
  type Program,
  type ProgramId,
  programs,
  shortName,
  type When,
  yearsOf,
} from "@niyamkit/nepal";
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { problemOf, reportFor } from "./ask.js";

const YEAR = { fiscalYear: "2083/84" };
const salary = (amount: number, more: Record<string, unknown> = {}) => ({
  filing: "single",
  employment_income: `${amount}`,
  ...more,
});
const codeOf = (id: ProgramId, when: When, inputs: Record<string, unknown>) =>
  problemOf(calculate(id, when, inputs)).code;

const PLAIN = ["bands_single"];

describe("calculate", () => {
  it("says how far a result can be trusted, and why", () => {
    expect(reportFor("income-tax", YEAR, salary(1_200_000)).status).toBe("official");
    const withFund = salary(1_500_000, {
      retirement_fund: "epf_or_cit",
      retirement_contribution: "300000",
    });
    const result = reportFor("income-tax", YEAR, withFund);
    expect(result.status).toBe("interpretation");
    expect(result.otherReadings).toEqual([
      expect.objectContaining({
        param: "np.income_tax.param.epf_or_cit_waives_first_band",
        results: { first_band_tax: "0.00", tax: "20000.00" },
      }),
    ]);
    expect(result.results.tax).toBe("30000.00");
  });

  it("lets a plain salary rest on the tax bands and nothing else", () => {
    const { values, checked } = reportFor("income-tax", YEAR, salary(1_200_000));
    expect(values.map(({ id }) => id.split(".").at(-1)).toSorted()).toEqual(PLAIN);
    expect(checked).toBe(false);
  });

  it("leaves out other readings that change nothing", () => {
    const small = salary(1_200_000, { medical_expenses: "1000" });
    expect(reportFor("income-tax", YEAR, small).otherReadings).toEqual([]);
    const large = salary(1_200_000, { medical_expenses: "100000" });
    expect(reportFor("income-tax", YEAR, large).otherReadings).toHaveLength(1);
  });

  it("gives a source for every value it used, and says that no person has checked it", () => {
    const { values, assumed, steps, laws } = reportFor("income-tax", YEAR, salary(3_000_000));
    expect(values.every(({ citations }) => citations.length > 0)).toBe(true);
    expect(values.map(({ checkedBy }) => checkedBy)).toEqual(values.map(() => null));
    expect(assumed.map(({ input }) => input)).toContain("is_resident");
    expect(assumed.every(({ note }) => note.en !== "" && note.ne !== "")).toBe(true);
    expect(steps.length).toBeGreaterThan(3);
    expect(laws.map(({ law }) => law).join()).toContain("section 4(2)");
  });

  it("reports the value in force in the year, not the newest one", () => {
    const bandsIn = (fiscalYear: string) =>
      reportFor("income-tax", { fiscalYear }, salary(1_200_000)).values.find(({ id }) =>
        id.endsWith("bands_single"),
      )?.value;
    expect(bandsIn("2082/83")).toEqual(expect.arrayContaining([{ upTo: null, rate: "0.39" }]));
    expect(bandsIn("2083/84")).toEqual(expect.arrayContaining([{ upTo: null, rate: "0.29" }]));
  });

  it("tells the user about an input that no rule used", () => {
    const fees = salary(1_200_000, { education_fees: "50000" });
    expect(reportFor("income-tax", { fiscalYear: "2082/83" }, fees).unread).toEqual([
      "education_fees",
    ]);
  });

  it.each([
    [{ employment_income: "1" }, "MISSING_INPUT"],
    [salary(1, { salary: "2" }), "UNKNOWN_INPUT"],
    [salary(1, { __proto__x: "2" }), "UNKNOWN_INPUT"],
    [{ filing: "single", employment_income: 5 }, "INVALID_INPUT"],
    [{ filing: "alone", employment_income: "5" }, "INVALID_INPUT"],
    [salary(1, { is_resident: false }), "UNSUPPORTED_CASE"],
    [salary(1, { has_other_income: true }), "UNSUPPORTED_CASE"],
    [salary(100, { retirement_contribution: "10" }), "UNSUPPORTED_CASE"],
    [salary(100, { retirement_fund: "ssf" }), "UNSUPPORTED_CASE"],
    [salary(100, { employer_car: true }), "UNSUPPORTED_CASE"],
    [salary(100, { employer_house: true, drawn_salary: "101" }), "UNSUPPORTED_CASE"],
  ])("refuses instead of guessing %#", (inputs, code) => {
    expect(codeOf("income-tax", YEAR, inputs)).toBe(code);
  });

  it("refuses a program it does not know", () => {
    expect(codeOf("toString" as ProgramId, YEAR, {})).toBe("UNKNOWN_PROGRAM");
  });
});

describe("points on which the law is unclear", () => {
  const readingOf = (year: string, inputs: Record<string, unknown>, param: string) => {
    const { results, otherReadings } = reportFor("income-tax", { fiscalYear: year }, inputs);
    const other = otherReadings.find((reading) => reading.param.endsWith(param));
    return { tax: Number(results.tax), other: Number(other?.results.tax) };
  };

  it("gives a range of at most Rs 10,000 when salary and pension share the first band", () => {
    const both = salary(900_000, { pension_income: "900000" });
    const { tax, other } = readingOf("2083/84", both, "salary_fills_first_band_first");
    expect(tax - other).toBeGreaterThan(0);
    expect(tax - other).toBeLessThanOrEqual(10_000);
  });

  it("gives a couple no rebate for women, and shows it as the other reading", () => {
    const couple = salary(1_200_000, { filing: "couple", is_woman: true });
    const { tax, other } = readingOf("2083/84", couple, "women_rebate_for_couples");
    expect([tax, other]).toEqual([30_000, 27_000]);
  });

  it("gives a woman with a pension no rebate, and shows it as the other reading", () => {
    const both = salary(1_200_000, { pension_income: "100000", is_woman: true });
    const { tax, other } = readingOf("2083/84", both, "women_rebate_with_pension");
    expect(other).toBeCloseTo(tax * 0.9);
  });

  it("takes a couple's share of the first band from their own first band", () => {
    const disabled = salary(1_200_000, { filing: "couple", is_disabled: true });
    const { results, otherReadings } = reportFor("income-tax", { fiscalYear: "2082/83" }, disabled);
    expect(results.total_deductions).toBe("300000.00");
    expect(otherReadings.map((reading) => reading.results.total_deductions)).toEqual(["250000.00"]);
    // One table for all since 2083/84, so the question is gone.
    expect(reportFor("income-tax", YEAR, disabled).otherReadings).toEqual([]);
  });
});

describe("retirement funds", () => {
  const paid = (fund: string) =>
    salary(1_500_000, { retirement_fund: fund, retirement_contribution: "600000" });
  it.each([
    ["2080/81", "ssf", "500000.00", "0.00"],
    ["2080/81", "pension_fund", "300000.00", "0.00"],
    ["2080/81", "epf_or_cit", "300000.00", "5000.00"],
    ["2083/84", "ssf", "500000.00", "0.00"],
    ["2083/84", "pension_fund", "500000.00", "0.00"],
    ["2083/84", "epf_or_cit", "500000.00", "10000.00"],
  ])("in %s a member of %s deducts %s and pays %s on the first band", (year, fund, cut, tax) => {
    const { results } = reportFor("income-tax", { fiscalYear: year }, paid(fund));
    expect(results).toMatchObject({ retirement_deduction: cut, first_band_tax: tax });
  });
});

describe("law that changed inside a year", () => {
  it("knows that Ordinance 21 left the tax on foreign service income alone", () => {
    const paid = { received: "100000", is_in_business: false };
    const { results, values } = reportFor("foreign-service-tax", { on: "2026-12-09" }, paid);
    expect(results.tax).toBe("5000.00");
    expect(values[0]?.citations.map(({ title }) => title).join()).toContain("No. 21");
  });

  const ssf = (from: string, to: string, basic: string, total: string) =>
    calculate("ssf-contribution", { from, to }, { basic_pay: basic, total_pay: total });

  it("refuses the month in which the contribution floor began", () => {
    expect(problemOf(ssf("2026-11-17", "2026-12-16", "1", "2")).code).toBe(
      "LAW_CHANGES_WITHIN_PERIOD",
    );
  });

  it("applies the floor only after it began", () => {
    const before = ssf("2026-10-18", "2026-11-17", "20000", "50000");
    const after = ssf("2026-12-16", "2027-01-15", "20000", "50000");
    expect(before.ok && before.report.results.contribution_base).toBe("20000.00");
    expect(after.ok && after.report.results.contribution_base).toBe("30000.00");
  });

  it("allows basic pay equal to total pay and refuses more", () => {
    expect(ssf("2026-08-17", "2026-09-17", "2", "2").ok).toBe(true);
    expect(ssf("2026-08-17", "2026-09-17", "3", "2").ok).toBe(false);
  });
});

describe("social allowance", () => {
  const MONTH = { on: "2026-12-20" };
  it("is given only for the year whose table was read", () => {
    const widow = { group: "widow", age: "30" };
    expect(codeOf("social-allowance", { on: "2026-01-20" }, widow)).toBe("NO_LAW_FOR_PERIOD");
  });

  it("pays for two children at most", () => {
    const amount = (children: string) =>
      Number(
        reportFor("social-allowance", MONTH, { group: "child", age: "3", children }).results
          .monthly_amount,
      );
    expect(amount("2")).toBe(2 * amount("1"));
    expect(amount("5")).toBe(amount("2"));
  });
});

describe("a month's pay", () => {
  const job = { basic_pay: "20000", total_pay: "30000", in_ssf: false };
  const on = { on: "2027-01-01" };

  it("refuses more overtime than the Act allows, and basic pay above total pay", () => {
    expect(codeOf("labour-pay", on, { ...job, overtime_hours: "110" })).toBe("UNSUPPORTED_CASE");
    expect(reportFor("labour-pay", on, { ...job, overtime_hours: "109" }).results).toBeDefined();
    expect(codeOf("labour-pay", on, { ...job, basic_pay: "30001" })).toBe("UNSUPPORTED_CASE");
  });

  it("shows overtime at a thirtieth of the month too", () => {
    const { results, otherReadings } = reportFor("labour-pay", on, { ...job, overtime_hours: "8" });
    expect(results.overtime_pay).toBe("1153.85");
    expect(otherReadings[0]?.results.overtime_pay).toBe("1000.00");
  });
});

describe("hire vehicles", () => {
  it("stops for a kind of vehicle that the older table does not list", () => {
    const rickshaw = { vehicle: "e_rickshaw" };
    expect(codeOf("hire-vehicle-tax", { fiscalYear: "2082/83" }, rickshaw)).toBe(
      "NO_LAW_FOR_PERIOD",
    );
    expect(reportFor("hire-vehicle-tax", YEAR, rickshaw).results.tax).toBe("3500.00");
  });
});

describe("tax withheld from a payment", () => {
  const program = findProgram("withholding-tax") as Program;
  const kinds = program.inputs[0]?.choices?.map(({ code }) => code) ?? [];

  it("never withholds more than the payment, and says for each kind whether that is final", async () => {
    const answers = new Set<unknown>();
    const amounts = fc.integer({ min: 0, max: 10_000_000 });
    await fc.assert(
      fc.property(fc.constantFrom(...kinds), amounts, (payment, amount) => {
        const { results } = reportFor(
          "withholding-tax",
          { on: "2026-12-20" },
          { payment, amount: `${amount}` },
        );
        expect(Number(results.tax) + Number(results.received)).toBeCloseTo(amount, 1);
        expect(Number(results.tax)).toBeLessThanOrEqual(amount / 4);
        expect(results.is_final === "nothing").toBe(Number(results.tax) === 0);
        answers.add(results.is_final);
      }),
      { numRuns: 1000 },
    );
    expect(answers.size).toBe(7);
  });
});

describe("what every result leaves out", () => {
  it("names nothing that an input covers", () => {
    const limits = JSON.stringify(programs[0].limits);
    expect(limits).not.toMatch(/donation|gift|car |house|चन्दा|सवारी|घर /i);
  });
});

describe("open points of the income tax", () => {
  it("shows what a house is worth if allowances count too", () => {
    const { otherReadings, results } = reportFor(
      "income-tax",
      YEAR,
      salary(3_000_000, { employer_house: true, drawn_salary: "1000000" }),
    );
    expect(results.assessable_income).toBe("3020000.00");
    const other = otherReadings.find(({ param }) => param.endsWith("benefits_use_basic_salary"));
    expect(other?.results.assessable_income).toBe("3060000.00");
  });

  it("shows the smaller gift deduction if other deductions come first", () => {
    const { otherReadings, results } = reportFor(
      "income-tax",
      YEAR,
      salary(3_000_000, { charity_gifts: "200000", life_premium: "40000" }),
    );
    expect(results.total_deductions).toBe("190000.00");
    const other = otherReadings.find(({ param }) => param.endsWith("gift_share_before_schedule_1"));
    expect(other?.results.total_deductions).toBe("188000.00");
  });
});

describe("small business tax", () => {
  const shop = {
    turnover: "8000000",
    income: "700000",
    location: "metro",
    trade: "goods",
    is_professional: false,
  };
  it.each([
    [{ is_professional: true }],
    [{ income: "1000001" }],
    [{ turnover: "10000001" }],
    [{ turnover: "2000000" }],
    [{ has_other_income: true }],
  ])("refuses what the simple returns do not cover %#", (change) => {
    expect(codeOf("small-business-tax", YEAR, { ...shop, ...change })).toBe("UNSUPPORTED_CASE");
  });
});

describe("properties of the income tax", () => {
  const amounts = fc.integer({ min: 0, max: 20_000_000 });
  const years = fc.constantFrom(...yearsOf(programs[0]));
  const taxOn = (fiscalYear: string, inputs: Record<string, unknown>) =>
    Number(reportFor("income-tax", { fiscalYear }, inputs).results.tax);

  it("never falls when income rises, and never takes more than the raise", async () => {
    await fc.assert(
      fc.property(years, amounts, fc.integer({ min: 1, max: 1_000_000 }), (year, income, raise) => {
        const growth = taxOn(year, salary(income + raise)) - taxOn(year, salary(income));
        expect(growth).toBeGreaterThanOrEqual(0);
        expect(growth).toBeLessThan(raise);
      }),
    );
  });

  it("never rises when a relief is claimed", async () => {
    const relief = fc.constantFrom(
      { is_woman: true },
      { is_disabled: true },
      { remote_area: "a" },
      { life_premium: "40000" },
      { health_premium: "9000" },
      { building_premium: "4000" },
      { medical_expenses: "5000" },
      { charity_gifts: "90000" },
      { relief_fund_gifts: "90000" },
    );
    await fc.assert(
      fc.property(years, amounts, relief, (year, income, claim) => {
        expect(taxOn(year, salary(income, claim))).toBeLessThanOrEqual(taxOn(year, salary(income)));
      }),
    );
  });
});

describe("every program", () => {
  it("survives hostile input without throwing, and can explain itself", async () => {
    const text = fc.oneof(
      fc.string(),
      fc.constantFrom("9".repeat(5000), "1e999", "-0", "NaN", "__proto__", "\u202e1"),
      fc.integer({ min: 0, max: 10 ** 9 }).map((n) => formatMoney(rupees(n))),
    );
    const when = fc.constantFrom<When>(YEAR, { on: "2026-12-20" }, { fiscalYear: "x" });
    await fc.assert(
      fc.property(
        fc.constantFrom(...programs),
        when,
        fc.array(text, { minLength: 20, maxLength: 20 }),
        (program, time, texts) => {
          const inputs = Object.fromEntries(
            program.inputs.map(({ id, kind, choices }, index) => [
              shortName(id),
              kind === "bool" ? false : (choices?.[0]?.code ?? texts[index]),
            ]),
          );
          const answer = calculate(program.id, time, inputs);
          if (!answer.ok) expect(explain(answer.problem).ne).toMatch(/[\u0900-\u097f]/u);
        },
      ),
    );
  });
});
