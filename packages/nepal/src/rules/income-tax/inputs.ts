// SPDX-License-Identifier: Apache-2.0
import { input, NO_MONEY } from "@niyamkit/engine";
import { choice, say } from "../../say.js";
import { inputId } from "./base.js";

const none = { value: NO_MONEY, note: say("Taken as zero", "शून्य मानियो") };

export const filing = input(
  inputId("filing"),
  "code",
  say("Pay tax as", "एकल वा दम्पती, कसरी कर तिर्ने?"),
  {
    choices: [choice("single", "One person", "एकल"), choice("couple", "Couple together", "दम्पती")],
    help: say(
      "A couple may choose to be taxed together. Then enter the income of both. A widow or widower with a dependent child counts as a couple.",
      "दम्पतीले सँगै कर तिर्न रोज्न सक्छन्। त्यसो भए दुवैको आय भर्नुहोस्। आश्रित सन्तान भएका विधवा वा विधुर पनि दम्पतीसरह मानिन्छन्।",
    ),
  },
);
export const employmentIncome = input(
  inputId("employment_income"),
  "money",
  say("Salary for the year", "वर्षभरिको तलब (पारिश्रमिक आय)"),
  {
    help: say(
      "All pay before tax, with allowances, bonus and what your employer pays into a retirement fund.",
      "भत्ता, बोनस र रोजगारदाताले अवकाश कोषमा थपेको रकमसहित, करअघिको सबै तलब।",
    ),
  },
);
export const employerCar = input(
  inputId("employer_car"),
  "bool",
  say(
    "Car from the employer for private use?",
    "निजी प्रयोगका लागि रोजगारदाताले सवारी साधन दिएको हो?",
  ),
  {
    help: say(
      "Say no if the salary above already counts it.",
      "माथिको तलबमा यो जोडिसकेको भए होइन भन्नुहोस्।",
    ),
    ifOmitted: { value: false, note: say("Taken as no car", "सवारी साधन नभएको मानियो") },
  },
);
export const employerHouse = input(
  inputId("employer_house"),
  "bool",
  say("House from the employer?", "रोजगारदाताले बस्ने घर दिएको हो?"),
  {
    help: say(
      "Say no if the salary above already counts it.",
      "माथिको तलबमा यो जोडिसकेको भए होइन भन्नुहोस्।",
    ),
    ifOmitted: { value: false, note: say("Taken as no house", "घर नभएको मानियो") },
  },
);
export const drawnSalary = input(
  inputId("drawn_salary"),
  "money",
  say("Basic salary for the year, without allowances", "वर्षभरिको भत्ताबाहेकको खाइपाई आएको तलब"),
  {
    help: say(
      "Only needed with a car or a house from the employer. Their taxable value is a share of it.",
      "रोजगारदाताले सवारी साधन वा घर दिएको भए मात्र चाहिन्छ। तिनको करयोग्य मूल्य यसकै हिस्सा हो।",
    ),
    ifOmitted: none,
  },
);
export const retirementFund = input(
  inputId("retirement_fund"),
  "code",
  say("Retirement fund", "अवकाश कोष"),
  {
    choices: [
      choice("none", "None", "छैन"),
      choice("ssf", "Social Security Fund", "सामाजिक सुरक्षा कोष"),
      choice("pension_fund", "Contributory pension fund", "योगदानमा आधारित निवृत्तभरण कोष"),
      choice(
        "epf_or_cit",
        "Only Provident Fund, CIT or another fund",
        "सञ्चय कोष, नागरिक लगानी कोष वा अन्य मात्र",
      ),
    ],
    help: say(
      "If you pay into the Social Security Fund and another fund, choose the Social Security Fund and enter the total.",
      "सामाजिक सुरक्षा कोष र अर्को कोष दुवैमा रकम जम्मा गर्नुहुन्छ भने सामाजिक सुरक्षा कोष रोजेर जम्मा रकम भर्नुहोस्।",
    ),
    ifOmitted: {
      value: "none",
      note: say("Taken as no retirement fund", "अवकाश कोष नभएको मानियो"),
    },
  },
);
export const retirementContribution = input(
  inputId("retirement_contribution"),
  "money",
  say("Paid into the fund in the year", "वर्षभरि कोषमा जम्मा रकम"),
  {
    help: say(
      "Your own part and your employer's part together.",
      "तपाईं र रोजगारदाता दुवैको योगदान जोडेर।",
    ),
    ifOmitted: none,
  },
);
export const isWoman = input(inputId("is_woman"), "bool", say("Are you a woman?", "महिला हो?"), {
  help: say(
    "A woman whose only income is a salary pays less.",
    "तलब मात्र आय भएकी महिलाले करमा छुट पाउँछिन्।",
  ),
  ifOmitted: {
    value: false,
    note: say("The rebate for women was not applied", "महिला छुट लगाइएको छैन"),
  },
});
export const pensionIncome = input(
  inputId("pension_income"),
  "money",
  say("Pension for the year", "वर्षभरिको निवृत्तभरण (पेन्सन)"),
  { ifOmitted: none },
);
export const hasOtherIncome = input(
  inputId("has_other_income"),
  "bool",
  say("Any other income?", "अन्य स्रोतबाट पनि आय भएको हो?"),
  {
    help: say(
      "For example from a business, rent, shares or interest.",
      "जस्तै व्यवसाय, भाडा, सेयर वा ब्याजबाट।",
    ),
    ifOmitted: { value: false, note: say("Taken as no other income", "अन्य आय नभएको मानियो") },
  },
);
export const isResident = input(
  inputId("is_resident"),
  "bool",
  say("Resident of Nepal for tax?", "करका लागि नेपालको बासिन्दा हो?"),
  { ifOmitted: { value: true, note: say("Taken as resident", "नेपालको बासिन्दा मानियो") } },
);
export const isDisabled = input(
  inputId("is_disabled"),
  "bool",
  say("Person with a disability?", "अपाङ्गता भएको व्यक्ति हो?"),
  { ifOmitted: { value: false, note: say("Taken as no disability", "अपाङ्गता नभएको मानियो") } },
);
export const remoteArea = input(
  inputId("remote_area"),
  "code",
  say("Work in a remote area", "दुर्गम क्षेत्रमा काम"),
  {
    choices: [
      choice("none", "No", "होइन"),
      choice("a", "Class A", "क वर्ग"),
      choice("b", "Class B", "ख वर्ग"),
      choice("c", "Class C", "ग वर्ग"),
      choice("d", "Class D", "घ वर्ग"),
      choice("e", "Class E", "ङ वर्ग"),
    ],
    help: say(
      "Only for the whole year. The tax office lists the class of each place.",
      "वर्षभरि काम गरेको भए मात्र। कुन ठाउँ कुन वर्गमा पर्छ भन्ने सूची कर कार्यालयमा हुन्छ।",
    ),
    ifOmitted: { value: "none", note: say("Taken as no remote area", "दुर्गम क्षेत्र नभएको मानियो") },
  },
);
export const lifePremium = input(
  inputId("life_premium"),
  "money",
  say("Life insurance premium", "जीवन बीमा प्रिमियम"),
  { ifOmitted: none },
);
export const healthPremium = input(
  inputId("health_premium"),
  "money",
  say("Health insurance premium", "स्वास्थ्य बीमा प्रिमियम"),
  { ifOmitted: none },
);
export const buildingPremium = input(
  inputId("building_premium"),
  "money",
  say("Insurance premium for your own home", "निजी भवनको बीमा प्रिमियम"),
  { ifOmitted: none },
);
export const educationFees = input(
  inputId("education_fees"),
  "money",
  say("Children's education fees", "सन्ततिको शिक्षण शुल्क"),
  { ifOmitted: none },
);
export const charityGifts = input(
  inputId("charity_gifts"),
  "money",
  say("Gifts to approved charities", "कर छुट पाएका संस्थालाई दिएको चन्दा"),
  {
    help: say(
      "Only gifts to a tax-exempt organisation that the tax office has approved.",
      "आन्तरिक राजस्व विभागबाट स्वीकृत कर छुट पाएका संस्थालाई दिएको रकम मात्र।",
    ),
    ifOmitted: none,
  },
);
export const reliefFundGifts = input(
  inputId("relief_fund_gifts"),
  "money",
  say("Given to a government relief fund", "सरकारी राहत वा पुनर्निर्माण कोषमा दिएको रकम"),
  {
    help: say(
      "The Prime Minister's disaster relief fund, or the reconstruction fund of the Government of Nepal.",
      "प्रधानमन्त्री दैवी प्रकोप उद्धार कोष वा नेपाल सरकारको पुनर्निर्माण कोष।",
    ),
    ifOmitted: none,
  },
);
export const medicalExpenses = input(
  inputId("medical_expenses"),
  "money",
  say("Approved medical expenses", "स्वीकृत औषधि उपचार खर्च"),
  { ifOmitted: none },
);
