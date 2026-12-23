// SPDX-License-Identifier: Apache-2.0
import { formula, type Input, isPositive, type Label, NO_MONEY, variable } from "@niyamkit/engine";
import { since, yearsFrom } from "../../fiscal-year.js";
import { say } from "../../say.js";
import { EVERY_YEAR, firstBandOf, param, variableId } from "./base.js";
import * as inputs from "./inputs.js";

const bandsSingle = param("bands_single", "bands");
const bandsCouple = param("bands_couple", "bands");

export const bandsInForce = variable(
  variableId("bands"),
  "bands",
  say("Tax bands that apply", "लागू हुने कर दर"),
  [
    formula("bands", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(1) and (2)",
      deps: { filing: inputs.filing, single: bandsSingle, couple: bandsCouple },
      run: (get) => (get.filing() === "couple" ? get.couple() : get.single()),
    }),
  ],
);

/** The amount of which the pension and disability deductions are a share. */
const shareBase = variable(
  variableId("share_base"),
  "money",
  say("First band, as the base of shares", "हिस्सा गणना गर्ने पहिलो स्ल्याब"),
  [
    formula("money", {
      period: yearsFrom("2080/81", "2082/83"),
      law: "Income Tax Act, Schedule 1, section 1(9ka) and (10)",
      deps: {
        filing: inputs.filing,
        single: bandsSingle,
        couple: bandsCouple,
        ownBand: param("couple_band_sets_shares", "bool"),
      },
      run: (get) => {
        const usesCouple = get.filing() === "couple" && get.ownBand();
        return firstBandOf(usesCouple ? get.couple() : get.single()).limit;
      },
    }),
    formula("money", {
      period: since("2083/84"),
      law: "Income Tax Act, Schedule 1, section 1(9ka) and (10)",
      deps: { bands: bandsInForce },
      run: (get) => firstBandOf(get.bands()).limit,
    }),
  ],
);

const SHARE_OF_FIRST_BAND = say("Share of the first band", "पहिलो स्ल्याबको हिस्सा");

const pensionDeduction = variable(
  variableId("pension_deduction"),
  "money",
  say("Pension deduction", "निवृत्तभरण छुट"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(9ka); Income Tax Rules, rule 39",
      deps: {
        pension: inputs.pensionIncome,
        base: shareBase,
        share: param("pension_share", "ratio"),
      },
      run: (get, op) =>
        isPositive(get.pension())
          ? op.min(
              say("Not more than the pension itself", "निवृत्तभरणभन्दा बढी होइन"),
              op.times(SHARE_OF_FIRST_BAND, get.base(), get.share()),
              get.pension(),
            )
          : NO_MONEY,
    }),
  ],
);

const disabilityDeduction = variable(
  variableId("disability_deduction"),
  "money",
  say("Disability deduction", "अपाङ्गता छुट"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(10)",
      deps: {
        isDisabled: inputs.isDisabled,
        base: shareBase,
        share: param("disability_share", "ratio"),
      },
      run: (get, op) =>
        get.isDisabled() ? op.times(SHARE_OF_FIRST_BAND, get.base(), get.share()) : NO_MONEY,
    }),
  ],
);

const remoteAreaDeduction = variable(
  variableId("remote_area_deduction"),
  "money",
  say("Remote-area deduction", "दुर्गम क्षेत्र छुट"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1(5); Income Tax Rules, rule 38",
      deps: {
        area: inputs.remoteArea,
        a: param("remote_a", "money"),
        b: param("remote_b", "money"),
        c: param("remote_c", "money"),
        d: param("remote_d", "money"),
        e: param("remote_e", "money"),
      },
      run: (get) => {
        const area = get.area();
        return area === "none" ? NO_MONEY : get[area as "a" | "b" | "c" | "d" | "e"]();
      },
    }),
  ],
);

const cappedPremium = (
  name: string,
  label: Label,
  law: string,
  premium: Input<"money">,
  cap: string,
) =>
  variable(variableId(name), "money", label, [
    formula("money", {
      period: EVERY_YEAR,
      law,
      deps: { premium, cap: param(cap, "money") },
      run: (get, op) =>
        isPositive(get.premium())
          ? op.min(say("Premium, up to the cap", "सीमासम्मको प्रिमियम"), get.premium(), get.cap())
          : NO_MONEY,
    }),
  ]);

const lifeDeduction = cappedPremium(
  "life_deduction",
  say("Life insurance deduction", "जीवन बीमा कट्टी"),
  "Income Tax Act, Schedule 1, section 1(12)",
  inputs.lifePremium,
  "life_cap",
);
const healthDeduction = cappedPremium(
  "health_deduction",
  say("Health insurance deduction", "स्वास्थ्य बीमा कट्टी"),
  "Income Tax Act, Schedule 1, section 1(16)",
  inputs.healthPremium,
  "health_cap",
);
const buildingDeduction = cappedPremium(
  "building_deduction",
  say("Home insurance deduction", "भवन बीमा कट्टी"),
  "Income Tax Act, Schedule 1, section 1(16ka)",
  inputs.buildingPremium,
  "building_cap",
);

const educationDeduction = variable(
  variableId("education_deduction"),
  "money",
  say("Education fee deduction", "शिक्षण शुल्क कट्टी"),
  [
    formula("money", {
      period: yearsFrom("2080/81", "2082/83"),
      law: "No such deduction before the Finance Act 2083",
      deps: {},
      run: () => NO_MONEY,
    }),
    formula("money", {
      period: since("2083/84"),
      law: "Income Tax Act, Schedule 1, section 1(16kha)",
      deps: {
        fees: inputs.educationFees,
        share: param("education_share", "ratio"),
        cap: param("education_cap", "money"),
      },
      run: (get, op) =>
        isPositive(get.fees())
          ? op.min(
              say("Share of the fees, up to the cap", "सीमासम्मको शुल्कको हिस्सा"),
              op.times(say("Share of the fees", "शुल्कको हिस्सा"), get.fees(), get.share()),
              get.cap(),
            )
          : NO_MONEY,
    }),
  ],
);

export const scheduleOneDeductions = variable(
  variableId("schedule_1_deductions"),
  "money",
  say("Deductions of Schedule 1", "अनुसूची १ का कट्टी"),
  [
    formula("money", {
      period: EVERY_YEAR,
      law: "Income Tax Act, Schedule 1, section 1",
      deps: {
        pension: pensionDeduction,
        disability: disabilityDeduction,
        remote: remoteAreaDeduction,
        life: lifeDeduction,
        health: healthDeduction,
        building: buildingDeduction,
        education: educationDeduction,
      },
      run: (get, op) =>
        op.sum(
          say("Deductions of Schedule 1", "अनुसूची १ का कट्टी"),
          get.pension(),
          get.disability(),
          get.remote(),
          get.life(),
          get.health(),
          get.building(),
          get.education(),
        ),
    }),
  ],
);
