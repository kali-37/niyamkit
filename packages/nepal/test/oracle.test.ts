import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { evaluate, type Money, money, type Period, ratio, type Value } from "@niyamkit/engine";
import { findProgram, fiscalYear, programs, rules, shortName, yearsOf } from "@niyamkit/nepal";
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

/**
 * oracle/oracle.py was first written from the official readings alone, by an author who had not seen
 * this code. Later rules (R9 on) were added to both by one author, so they guard against slips and not
 * against a wrong reading. Both must give the same exact fraction of a paisa for random people.
 */
const RUNS = Number(process.env.ORACLE_RUNS ?? 5000);
const python = ["python3", "python"].find((name) => spawnSync(name, ["--version"]).status === 0);

const paisa = (most: number) => fc.oneof(fc.constant(0), fc.integer({ min: 0, max: most * 100 }));
/** Amounts that sit on, just under or just over a limit, where mistakes hide. */
const LAKH = 10_000_000;
const edges = fc
  .tuple(fc.constantFrom(5, 6, 7, 8, 10, 11, 15, 20, 25, 40, 50), fc.integer({ min: -1, max: 1 }))
  .map(([lakhs, step]) => lakhs * LAKH + step);

const person = fc.record({
  year: fc.constantFrom(...yearsOf(programs[0])),
  filing: fc.constantFrom("single", "couple"),
  isWoman: fc.boolean(),
  isDisabled: fc.boolean(),
  remote: fc.constantFrom("none", "a", "b", "c", "d", "e"),
  inSsf: fc.boolean(),
  employment: fc.oneof(edges, paisa(9_000_000)),
  pension: fc.oneof(fc.constant(0), paisa(3_000_000)),
  contribution: fc.integer({ min: 1, max: 90_000_000 }),
  life: paisa(80_000),
  health: paisa(40_000),
  building: paisa(20_000),
  education: paisa(200_000),
  medical: paisa(20_000),
  gifts: paisa(400_000),
  relief: paisa(300_000),
  drawnPercent: fc.integer({ min: 1, max: 100 }),
  hasCar: fc.boolean(),
  hasHouse: fc.boolean(),
});
type Person = typeof person extends fc.Arbitrary<infer T> ? T : never;

/** The engine refuses a car or a house without a basic salary. */
const inKind = ({ employment, drawnPercent, hasCar, hasHouse }: Person) => {
  const drawn = Math.floor((employment / 100) * drawnPercent);
  return { drawn, car: hasCar && drawn > 0, house: hasHouse && drawn > 0 };
};

const forOracle = (p: Person) => ({
  fiscalYear: p.year,
  filing: p.filing,
  gender: p.isWoman ? "female" : "other",
  employmentIncome: `${p.employment}`,
  otherIncome: "0",
  pensionIncome: `${p.pension}`,
  retirementContribution: `${p.contribution}`,
  contributesToSsfOrPensionFund: p.inSsf,
  soleProprietor: false,
  lifeInsurancePremium: `${p.life}`,
  healthInsurancePremium: `${p.health}`,
  buildingInsurancePremium: `${p.building}`,
  educationFees: `${p.education}`,
  medicalExpenses: `${p.medical}`,
  charityGifts: `${p.gifts}`,
  reliefFundGifts: `${p.relief}`,
  remoteZone: p.remote === "none" ? "none" : p.remote.toUpperCase(),
  disabled: p.isDisabled,
  drawnSalary: `${inKind(p).drawn}`,
  employerCar: inKind(p).car,
  employerHouse: inKind(p).house,
});

/** Left out: the oracle has no such field, or the cases in calculate.test.ts cover it. */
const NOT_COMPARED = ["has_other_income", "is_resident"];

const amount = (value: number): Money => money(ratio(BigInt(value)));
const forEngine = (p: Person): ReadonlyMap<string, Value> =>
  new Map(
    Object.entries({
      filing: p.filing,
      is_woman: p.isWoman,
      is_disabled: p.isDisabled,
      remote_area: p.remote,
      retirement_fund: p.inSsf ? "ssf" : "epf_or_cit",
      employment_income: amount(p.employment),
      pension_income: amount(p.pension),
      retirement_contribution: amount(p.contribution),
      life_premium: amount(p.life),
      health_premium: amount(p.health),
      building_premium: amount(p.building),
      education_fees: amount(p.education),
      medical_expenses: amount(p.medical),
      charity_gifts: amount(p.gifts),
      relief_fund_gifts: amount(p.relief),
      drawn_salary: amount(inKind(p).drawn),
      employer_car: inKind(p).car,
      employer_house: inKind(p).house,
    }).map(([name, value]) => [`np.income_tax.input.${name}`, value]),
  );

const COMPARED = {
  assessable_income: "assessableIncome",
  total_deductions: "totalDeductions",
  taxable_income: "taxableIncome",
  first_band_tax: "firstBandTax",
  higher_bands_tax: "otherBandTax",
  women_rebate: "womenRebate",
  medical_credit: "medicalCredit",
  tax: "tax",
} as const;

const targets = findProgram("income-tax")?.outputs.map(({ id }) => id) ?? [];
const engineAnswer = (p: Person): Record<string, string> => {
  const when = fiscalYear(p.year) as Period;
  const outcome = evaluate(rules, { targets, period: when, inputs: forEngine(p) });
  if (!outcome.ok) throw new Error(`${outcome.error.code} for ${JSON.stringify(p)}`);
  const exact = (name: string): string => {
    const { num, den } = (outcome.values.get(`np.income_tax.${name}`) as Money).paisa;
    return den === 1n ? `${num}` : `${num}/${den}`;
  };
  return Object.fromEntries(Object.entries(COMPARED).map(([ours, its]) => [its, exact(ours)]));
};

it("compares every input of the income tax", async () => {
  const [someone] = await fc.sample(person, { numRuns: 1 });
  const compared = [...forEngine(someone as Person).keys()].map(shortName);
  const all = findProgram("income-tax")?.inputs.map(({ id }) => shortName(id)) ?? [];
  expect([...compared, ...NOT_COMPARED].toSorted()).toEqual(all.toSorted());
});

describe.skipIf(!python)("income tax against the independent Python oracle", () => {
  it(`agrees to the last fraction of a paisa for ${RUNS} random people`, {
    timeout: 120_000,
  }, async () => {
    const people = await fc.sample(person, { numRuns: RUNS });
    const script = fileURLToPath(new URL("../../../oracle/oracle.py", import.meta.url));
    const { stdout, status, stderr } = spawnSync(python as string, [script], {
      input: people.map((p) => JSON.stringify(forOracle(p))).join("\n"),
      encoding: "utf8",
      maxBuffer: 2 ** 28,
    });
    expect(status, stderr).toBe(0);
    const answers = stdout
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line) as Record<string, string>);
    expect(people).toHaveLength(RUNS);
    expect(answers).toHaveLength(RUNS);
    for (const [index, p] of people.entries()) {
      expect(engineAnswer(p), JSON.stringify(p)).toEqual(answers[index]);
    }
  });
});
