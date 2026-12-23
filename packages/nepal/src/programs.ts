// SPDX-License-Identifier: Apache-2.0
import type { Input, Label, Variable } from "@niyamkit/engine";
import * as foreignServiceTax from "./rules/foreign-service-tax.js";
import * as hireVehicleTax from "./rules/hire-vehicle-tax.js";
import * as incomeTax from "./rules/income-tax/index.js";
import * as labourPay from "./rules/labour-pay.js";
import * as smallBusinessTax from "./rules/small-business-tax.js";
import * as socialAllowance from "./rules/social-allowance.js";
import * as socialSecurityFund from "./rules/social-security-fund.js";
import * as withholdingTax from "./rules/withholding-tax.js";
import type { Per } from "./when.js";

/** A question people ask, with the inputs it needs and the results it gives. */
export interface Program {
  readonly id: string;
  readonly title: Label;
  readonly per: Per;
  /** The first fiscal year for which this can be calculated. */
  readonly since: string;
  readonly inputs: readonly Input[];
  /** The headline result comes first. */
  readonly outputs: readonly [Variable, ...Variable[]];
  /** What the answer does not take into account. Always shown beside a result. */
  readonly limits: readonly Label[];
}

export const programs = [
  {
    id: "income-tax",
    title: { en: "Income tax on salary and pension", ne: "तलब र निवृत्तभरण (पेन्सन) मा लाग्ने आयकर" },
    per: "year",
    since: "2080/81",
    inputs: Object.values(incomeTax.inputs),
    outputs: incomeTax.outputs,
    limits: [
      {
        en: "Foreign allowances, tax already withheld and credits from earlier years are not counted.",
        ne: "वैदेशिक भत्ता, अग्रिम कट्टी भएको कर र अघिल्ला वर्षको कर मिलान गणनामा समावेश छैनन्।",
      },
      {
        en: "No rule for rounding the final tax was found, so the result is shown to the paisa.",
        ne: "अन्तिम कर रकम पूर्णाङ्कमा मिलाउने नियम नभेटिएकाले पैसासम्मको नतिजा देखाइएको छ।",
      },
      {
        en: "Other benefits from the employer, such as a cheap loan, and a lump sum from a retirement fund follow other rules.",
        ne: "सस्तो ऋणजस्ता रोजगारदाताले दिएका अन्य सुविधा र अवकाश कोषबाट एकमुष्ट पाएको रकममा अन्य नियम लाग्छ।",
      },
      {
        en: "Deductions are for the whole year. Work in a remote area for part of the year gives less.",
        ne: "कट्टी पूरा वर्षको हो। वर्षको केही समय मात्र दुर्गम क्षेत्रमा काम गरेको भए कम हुन्छ।",
      },
    ],
  },
  {
    id: "small-business-tax",
    title: { en: "Simple tax for a small business", ne: "साना व्यवसायको सरल कर" },
    per: "year",
    since: "2083/84",
    inputs: Object.values(smallBusinessTax.inputs),
    outputs: smallBusinessTax.outputs,
    limits: [
      {
        en: "Value added tax, late fees and instalment dates are not covered.",
        ne: "मूल्य अभिवृद्धि कर, विलम्ब शुल्क र किस्ताको मिति समावेश छैन।",
      },
    ],
  },
  {
    id: "foreign-service-tax",
    title: {
      en: "Foreign income from software, consultancy or social media",
      ne: "सफ्टवेयर, परामर्श वा सामाजिक सञ्जालको विदेशी आय",
    },
    per: "day",
    since: "2080/81",
    inputs: Object.values(foreignServiceTax.inputs),
    outputs: foreignServiceTax.outputs,
    limits: [
      {
        en: "Only for a resident who is not in business and is paid in foreign currency through a bank.",
        ne: "व्यवसाय नगर्ने र बैंकमार्फत विदेशी मुद्रा पाउने बासिन्दालाई मात्र लागू हुन्छ।",
      },
    ],
  },
  {
    id: "withholding-tax",
    title: { en: "Tax withheld from a payment", ne: "भुक्तानीमा कर कट्टी" },
    per: "day",
    since: "2083/84",
    inputs: Object.values(withholdingTax.inputs),
    outputs: withholdingTax.outputs,
    limits: [
      {
        en: "Salaries, listed shares, mutual funds and payments to non-residents are not covered.",
        ne: "तलब, सूचीकृत सेयर, सामूहिक लगानी कोष र गैरबासिन्दालाई गरिने भुक्तानी समावेश छैनन्।",
      },
      {
        en: "Some sales of land and homes are free of tax. This is not checked here.",
        ne: "जग्गा र घरका केही बिक्रीमा कर लाग्दैन। त्यो यहाँ जाँचिएको छैन।",
      },
      {
        en: "Payments under one contract may have to be added together. Enter their total.",
        ne: "एउटै करारका भुक्तानी जोड्नुपर्ने हुन सक्छ। जम्मा रकम भर्नुहोस्।",
      },
    ],
  },
  {
    id: "hire-vehicle-tax",
    title: { en: "Yearly tax on hire vehicles", ne: "भाडाका सवारी साधनको वार्षिक कर" },
    per: "year",
    since: "2080/81",
    inputs: Object.values(hireVehicleTax.inputs),
    outputs: hireVehicleTax.outputs,
    limits: [
      {
        en: "Only the income tax of a person who owns hire vehicles. The vehicle tax of the province and all fees are left out.",
        ne: "भाडाका सवारी धनी प्राकृतिक व्यक्तिको आयकर मात्र। प्रदेशको सवारी साधन कर र अन्य दस्तुर समावेश छैनन्।",
      },
      {
        en: "Electric rickshaws and two-wheelers are covered from 2083/84. The earlier table did not list them.",
        ne: "ई-रिक्सा र दुई पाङ्ग्रे सवारी २०८३/८४ देखि मात्र समेटिएका छन्। अघिल्लो तालिकामा ती थिएनन्।",
      },
    ],
  },
  {
    id: "ssf-contribution",
    title: { en: "Social Security Fund contributions", ne: "सामाजिक सुरक्षा कोष योगदान" },
    per: "month",
    since: "2080/81",
    inputs: Object.values(socialSecurityFund.inputs),
    outputs: socialSecurityFund.outputs,
    limits: [
      {
        en: "Formal sector only. The self-employed and informal workers have other schemes.",
        ne: "औपचारिक क्षेत्रका लागि मात्र। स्वरोजगार र अनौपचारिक क्षेत्रका लागि अन्य योजना छन्।",
      },
      {
        en: "The 60% floor began on 22 Mangsir 2083. How it counts for that one month is not settled.",
        ne: "६० प्रतिशतको सीमा २२ मंसिर २०८३ देखि लागू भयो। त्यो महिनामा कसरी गणना हुन्छ भन्ने टुङ्गो छैन।",
      },
    ],
  },
  {
    id: "labour-pay",
    title: { en: "A month's pay under the Labour Act", ne: "श्रम ऐनअनुसार मासिक पारिश्रमिक" },
    per: "month",
    since: "2082/83",
    inputs: Object.values(labourPay.inputs),
    outputs: labourPay.outputs,
    limits: [
      {
        en: "Full-time work only. Part-time work, tea estates and public projects have minimum wages of their own.",
        ne: "पूरा समयको कामका लागि मात्र। आंशिक समय, चिया बगान र सार्वजनिक आयोजनाको न्यूनतम पारिश्रमिक छुट्टै छ।",
      },
      {
        en: "The festival payment comes once a year and is not part of the monthly cost. Managers may agree on other benefits instead of overtime pay.",
        ne: "चाडपर्व खर्च वर्षको एक पटक दिइने भएकाले मासिक खर्चमा जोडिएको छैन। व्यवस्थापकीय तहले अतिरिक्त समयको सट्टा अन्य सुविधा लिन सक्छ।",
      },
      {
        en: "Overtime is checked roughly against 24 hours a week. The limit of 4 hours a day is not checked.",
        ne: "अतिरिक्त समय हप्ताको २४ घण्टाको सीमासँग मोटामोटी जाँचिन्छ। दिनको ४ घण्टाको सीमा जाँचिँदैन।",
      },
      {
        en: "For members of the Social Security Fund the 60% floor began on 22 Mangsir 2083. How it counts for that one month is not settled.",
        ne: "सामाजिक सुरक्षा कोषका सदस्यका लागि ६० प्रतिशतको सीमा २२ मंसिर २०८३ देखि लागू भयो। त्यो महिनामा कसरी गणना हुन्छ भन्ने टुङ्गो छैन।",
      },
      {
        en: "Insurance, leave and what a contract or a collective agreement adds are not counted.",
        ne: "बीमा, बिदा र करार वा सामूहिक सम्झौताले थपेको सुविधा गणनामा समावेश छैन।",
      },
    ],
  },
  {
    id: "social-allowance",
    title: { en: "Social security allowance", ne: "सामाजिक सुरक्षा भत्ता" },
    per: "month",
    since: "2083/84",
    inputs: Object.values(socialAllowance.inputs),
    outputs: socialAllowance.outputs,
    limits: [
      {
        en: "Only age is checked. The ward office decides who is eligible, and a person can draw one allowance.",
        ne: "उमेर मात्र जाँचिन्छ। योग्यता वडा कार्यालयले तय गर्छ र एक व्यक्तिले एउटा मात्र भत्ता पाउँछ।",
      },
    ],
  },
] as const satisfies readonly Program[];

export type ProgramId = (typeof programs)[number]["id"];
export const findProgram = (id: string): Program | undefined =>
  programs.find((program) => program.id === id);

/** The last part of an id, which is the name that callers use: `np.ssf.input.basic_pay`. */
export const shortName = (id: string): string => id.slice(id.lastIndexOf(".") + 1);
