import { whatIf } from "@niyamkit/nepal";
import { describe, expect, it } from "vitest";
import { reportFor } from "./ask.js";

const YEAR = { fiscalYear: "2083/84" };
const PERSON = { filing: "single", employment_income: "1800000" };
const BANDS = "np.income_tax.param.bands_single";
const WIDER = [
  { upTo: "1200000", rate: "0.01" },
  { upTo: null, rate: "0.2" },
];
const compare = (changes: Record<string, unknown>, inputs: Record<string, unknown> = PERSON) =>
  whatIf("income-tax", YEAR, inputs, changes);
const comparisonFor = (...question: Parameters<typeof compare>) => {
  const answer = compare(...question);
  if (!answer.ok) throw new Error(JSON.stringify(answer.problem));
  return answer.comparison;
};

describe("a proposal for a new law", () => {
  it("names a flaw in a change by its full id", () => {
    const id = "np.income_tax.param.women_rebate";
    const answer = compare({ [id]: "-2" });
    expect(answer).toMatchObject({ ok: false, problem: { inputs: [id] } });
  });

  it("lets a limit fall to zero, but not a number that divides", () => {
    const pay = { basic_pay: "20800", total_pay: "30000", in_ssf: false, overtime_hours: "1" };
    const proposeZero = (name: string) =>
      whatIf("labour-pay", { on: "2027-01-01" }, pay, { [`np.labour_pay.param.${name}`]: "0" });
    expect(proposeZero("overtime_week_limit")).toMatchObject({
      problem: { code: "UNSUPPORTED_CASE" },
    });
    expect(proposeZero("paid_days")).toMatchObject({
      problem: { code: "INVALID_INPUT", reason: { en: "This number cannot be zero" } },
    });
  });

  it("is compared with the law, and both values are named", () => {
    const { law, proposal, changes, unread, status } = comparisonFor({ [BANDS]: WIDER });
    expect(status).toBe("official");
    expect(law).toEqual(reportFor("income-tax", YEAR, PERSON).results);
    // 1% of 12 lakh and 20% of the other 6 lakh
    expect(proposal.tax).toBe("132000.00");
    expect(changes).toMatchObject([{ id: BANDS, proposal: [{ upTo: "1200000.00" }, {}] }]);
    expect(unread).toEqual([]);
  });

  it("changes nothing when it repeats the law", () => {
    const first = comparisonFor({ [BANDS]: WIDER }).changes[0];
    const { law, proposal } = comparisonFor({ [BANDS]: first?.law });
    expect(proposal).toEqual(law);
  });

  it("says when a change never came up in this case", () => {
    const id = "np.income_tax.param.gift_cap";
    const { law, proposal, changes, unread } = comparisonFor({ [id]: "900000" });
    expect(proposal).toEqual(law);
    expect(changes).toEqual([]);
    expect(unread).toEqual([id]);
  });

  it.each<[string, Record<string, unknown>, string]>([
    ["an unknown value", { "np.income_tax.param.magic": "1" }, "UNKNOWN_PARAMETER"],
    ["an input", { "np.income_tax.input.filing": "single" }, "UNKNOWN_PARAMETER"],
    ["a negative share", { "np.income_tax.param.women_rebate": "-2" }, "INVALID_INPUT"],
    ["a month of no days", { "np.labour_pay.param.paid_days": "0" }, "INVALID_INPUT"],
    ["text for an amount", { "np.income_tax.param.gift_cap": "a lot" }, "INVALID_INPUT"],
    ["bands that fall", { [BANDS]: [{ upTo: "5", rate: "2" }] }, "INVALID_INPUT"],
    ["bands without an open end", { [BANDS]: WIDER.slice(0, 1) }, "INVALID_INPUT"],
  ])("is refused with %s", (_, changes, code) => {
    expect(compare(changes)).toMatchObject({ ok: false, problem: { code } });
  });

  it("is refused with the same words as a question about the law", () => {
    expect(compare({}, { filing: "single" })).toMatchObject({ problem: { code: "MISSING_INPUT" } });
    expect(compare({}, { ...PERSON, has_other_income: true })).toMatchObject({
      problem: { code: "UNSUPPORTED_CASE" },
    });
    expect(whatIf("magic", YEAR, PERSON, {})).toMatchObject({
      problem: { code: "UNKNOWN_PROGRAM" },
    });
  });
});
