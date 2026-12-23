// SPDX-License-Identifier: Apache-2.0
import { type Band, formula, isPositive, NO_MONEY, ratio, variable } from "@niyamkit/engine";
import { say } from "../../say.js";
import { EVERY_YEAR, firstBandOf, param, variableId } from "./base.js";
import { bandsInForce } from "./deductions.js";
import { employmentTotal } from "./income.js";
import * as inputs from "./inputs.js";
import { taxableIncome } from "./taxable-income.js";

const taxableSalary = variable(
  variableId("taxable_employment_income"),
  "money",
  say("Taxable income that comes from a salary", "तलबबाट भएको करयोग्य आय"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(1)(ka)",
      deps: {
        taxable: taxableIncome,
        employment: employmentTotal,
        pension: inputs.pensionIncome,
        salaryFirst: param("salary_fills_first_band_first", "bool"),
      },
      run: (get, op) => {
        // Which income comes first only matters when there is a pension too.
        if (!isPositive(get.pension())) return get.taxable();
        return get.salaryFirst()
          ? op.min(
              say("Salary, up to the taxable income", "करयोग्य आयसम्मको तलब"),
              get.employment(),
              get.taxable(),
            )
          : op.subtractToZero(
              say("Taxable income beyond the pension", "निवृत्तभरणभन्दा बढी करयोग्य आय"),
              get.taxable(),
              get.pension(),
            );
      },
    }),
  ],
);

export const firstBandTax = variable(
  variableId("first_band_tax"),
  "money",
  say("First-band tax (social security tax)", "पहिलो स्ल्याबको कर (सामाजिक सुरक्षा कर)"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(1)(ka) and its proviso",
      deps: {
        fund: inputs.retirementFund,
        otherFundsCount: param("epf_or_cit_waives_first_band", "bool"),
        salary: taxableSalary,
        bands: bandsInForce,
      },
      run: (get, op) => {
        const fund = get.fund();
        if (fund === "ssf" || fund === "pension_fund") return NO_MONEY;
        if (fund === "epf_or_cit" && get.otherFundsCount()) return NO_MONEY;
        const { limit, rate } = firstBandOf(get.bands());
        const inBand = op.min(
          say("Salary inside the first band", "पहिलो स्ल्याबभित्रको तलब"),
          get.salary(),
          limit,
        );
        return op.times(say("First-band tax", "पहिलो स्ल्याबको कर"), inBand, rate);
      },
    }),
  ],
);

export const higherBandsTax = variable(
  variableId("higher_bands_tax"),
  "money",
  say("Tax on the higher bands", "माथिल्ला स्ल्याबको कर"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(1) and (2)",
      deps: { taxable: taxableIncome, bands: bandsInForce },
      run: (get, op) => {
        const { limit, higher } = firstBandOf(get.bands());
        const untaxedFirst: Band = { upTo: limit, rate: ratio(0n) };
        return op.bands(
          say("Tax above the first band", "पहिलो स्ल्याबभन्दा माथिको कर"),
          get.taxable(),
          [untaxedFirst, ...higher],
        );
      },
    }),
  ],
);

export const womenRebate = variable(
  variableId("women_rebate"),
  "money",
  say("Rebate for women", "महिला कर छुट"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(11)",
      deps: {
        isWoman: inputs.isWoman,
        filing: inputs.filing,
        pension: inputs.pensionIncome,
        forCouples: param("women_rebate_for_couples", "bool"),
        withPension: param("women_rebate_with_pension", "bool"),
        firstBandTax,
        higherBandsTax,
        share: param("women_rebate", "ratio"),
      },
      run: (get, op) => {
        if (!get.isWoman()) return NO_MONEY;
        if (get.filing() === "couple" && !get.forCouples()) return NO_MONEY;
        if (isPositive(get.pension()) && !get.withPension()) return NO_MONEY;
        const before = op.sum(
          say("Tax before the rebate", "छुटअघिको कर"),
          get.firstBandTax(),
          get.higherBandsTax(),
        );
        return op.times(say("Rebate", "छुट"), before, get.share());
      },
    }),
  ],
);

const taxBeforeCredit = variable(
  variableId("tax_before_credit"),
  "money",
  say("Tax before the medical credit", "औषधि उपचार कर मिलानअघिको कर"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, section 4(2)",
      deps: { firstBandTax, higherBandsTax, rebate: womenRebate },
      run: (get, op) =>
        op.subtractToZero(
          say("Tax after the rebate", "छुटपछिको कर"),
          op.sum(
            say("Tax on all bands", "सबै स्ल्याबको कर"),
            get.firstBandTax(),
            get.higherBandsTax(),
          ),
          get.rebate(),
        ),
    }),
  ],
);

export const medicalCredit = variable(
  variableId("medical_credit"),
  "money",
  say("Medical tax credit", "औषधि उपचार कर मिलान"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, section 51; Income Tax Rules, rule 17",
      deps: {
        cost: inputs.medicalExpenses,
        tax: taxBeforeCredit,
        share: param("medical_share", "ratio"),
        cap: param("medical_cap", "money"),
      },
      run: (get, op) =>
        isPositive(get.cost())
          ? op.min(
              say("Share of the cost, up to the cap and the tax", "सीमा र करसम्मको खर्चको हिस्सा"),
              op.times(say("Share of the cost", "खर्चको हिस्सा"), get.cost(), get.share()),
              get.cap(),
              get.tax(),
            )
          : NO_MONEY,
    }),
  ],
);

export const tax = variable(
  variableId("tax"),
  "money",
  say("Income tax for the year", "वर्षभरिको आयकर"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, section 4(2)",
      deps: { before: taxBeforeCredit, credit: medicalCredit },
      run: (get, op) =>
        op.subtractToZero(say("Tax to pay", "तिर्नुपर्ने कर"), get.before(), get.credit()),
    }),
  ],
);
